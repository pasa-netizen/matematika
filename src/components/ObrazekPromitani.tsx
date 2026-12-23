// Obrázky k tématu 2.36: stavba z krychlí ve volném rovnoběžném promítání, plán stavby, nárys, půdorys
// a bokorys (stavby i základních těles), řez tělesa se skutečným tvarem, rýsování ve volném rovnoběžném
// promítání po krocích, síť libovolného tělesa (i chybná) a nabídka obrázků A až D.
// Barvy stěn odpovídají pohledům: přední modrá = nárys, boční oranžová = bokorys, horní zelená = půdorys.
// Geometrii počítají knihovny mnohosten.ts a pohledy.ts, tady se jen kreslí.

import type { ComponentChildren } from 'preact';
import type { Bod } from '../lib/obsahy';
import type { ObrazekT } from '../lib/telesa';
import { hrany, nakresli, plochaSit, POHLEDY, rez, skal, skutecnyTvar, stredTelesa, teleso, vhodnyPohled, VRP, type Pohled, type Rovina, type TelesoZ, type V3 } from '../lib/mnohosten';
import { NAZEV_POHLEDU, textPlanu, type Mriz, type Plan, type Smer } from '../lib/pohledy';
import type { ObrazekPohledu, ObrazekPohleduTelesa, ObrazekRezu, ObrazekSite3, ObrazekVrp } from '../lib/promitani';
import { Popisek } from './ObrazekObsah';

const f = (x: number) => x.toFixed(1);
export const bodyS = (b: Bod[]) => b.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
export const TRIDA: Record<Smer, string> = { narys: 'ot-predni', pudorys: 'ot-horni', bokorys: 'ot-bocni', bokorysZleva: 'ot-bocni' };

/** Měřítko a posun, aby se body vešly do obrázku. */
export function platno(b: Bod[], maxW: number, maxH: number, okraj: [number, number, number, number] = [10, 10, 10, 10], maxK = 90) {
  const [xs, ys] = [b.map((p) => p[0]), b.map((p) => p[1])];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const [h, p, d, l] = okraj;
  const k = Math.min((maxW - l - p) / (x1 - x0 || 1), (maxH - h - d) / (y1 - y0 || 1), maxK);
  return { k, w: (x1 - x0) * k + l + p, h: (y1 - y0) * k + h + d, M: ([x, y]: Bod): Bod => [l + (x - x0) * k, h + (y - y0) * k] };
}
export function Svg({ w, h, popis, children }: { w: number; h: number; popis: string; children: ComponentChildren }) {
  return (
    <svg viewBox={`0 0 ${f(w)} ${f(h)}`} style={{ width: `${Math.round(w)}px`, maxWidth: '100%', height: 'auto' }} role="img" aria-label={popis}>
      {children}
    </svg>
  );
}
const Usecka = ({ a, b, cls }: { a: Bod; b: Bod; cls: string }) => <line x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class={cls} />;

// ---------------------------------------------------------------------------
// Stavba z krychlí

const STENY_K: { n: V3; r: V3[]; cls: string }[] = [
  { n: [0, -1, 0], r: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], cls: 'ot-predni' },
  { n: [0, 1, 0], r: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], cls: 'ot-predni' },
  { n: [1, 0, 0], r: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], cls: 'ot-bocni' },
  { n: [-1, 0, 0], r: [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]], cls: 'ot-bocni' },
  { n: [0, 0, 1], r: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], cls: 'ot-horni' },
];

/** Viditelné stěny krychlí odzadu dopředu. Střed plánu je v počátku. */
export function stenyStavby(plan: Plan, p: Pohled): { body: V3[]; cls: string }[] {
  const [r, s] = [plan.length, plan[0].length];
  const v = (x: number, y: number) => plan[r - 1 - y]?.[x] ?? 0;
  const K: V3[] = [];
  for (let y = 0; y < r; y++) for (let x = 0; x < s; x++) for (let z = 0; z < v(x, y); z++) K.push([x, y, z]);
  K.sort((a, b) => skal(a, p.k) - skal(b, p.k));
  return K.flatMap(([x, y, z]) =>
    STENY_K.filter((t) => skal(t.n, p.k) > 1e-6 && v(x + t.n[0], y + t.n[1]) <= z + t.n[2] && (t.n[2] ? v(x, y) === z + 1 : true)).map((t) => ({ body: t.r.map((q): V3 => [q[0] + x - s / 2, q[1] + y - r / 2, q[2] + z]), cls: t.cls })),
  );
}

export function Stavba({ plan, sipky, pohled = VRP, maxW = 260, maxH = 210, ramec }: { plan: Plan; sipky?: boolean; pohled?: Pohled; maxW?: number; maxH?: number; ramec?: number }) {
  const [r, s] = [plan.length, plan[0].length];
  const vys = Math.max(...plan.flat(), 1);
  const roh = (x: number, y: number, z = 0): Bod => pohled.P([x - s / 2, y - r / 2, z]);
  const st = stenyStavby(plan, pohled);
  // otočná stavba má pevné měřítko, aby při otáčení neskákala
  const R = Math.hypot(r, s) / 2;
  const obal: Bod[] = ramec ? [[-R, -ramec], [R, R * 0.8]] : [roh(0, 0), roh(s, 0), roh(s, r), roh(0, r), ...st.flatMap((x) => x.body.map(pohled.P))];
  const m = platno(obal, maxW, maxH, sipky ? [8, 62, 26, 8] : [8, 8, 8, 8], 44);
  const G = [];
  for (let i = 0; i <= s; i++) G.push(<Usecka key={`x${i}`} a={m.M(roh(i, 0))} b={m.M(roh(i, r))} cls="opr-podlozka" />);
  for (let i = 0; i <= r; i++) G.push(<Usecka key={`y${i}`} a={m.M(roh(0, i))} b={m.M(roh(s, i))} cls="opr-podlozka" />);
  const [zp, bo] = [m.M(roh(s / 2, 0)), m.M(roh(s, r / 2))];
  return (
    <Svg w={m.w} h={m.h} popis={`Stavba z krychlí, počet krychlí na políčkách odzadu dopředu: ${textPlanu(plan)}. Nejvyšší sloupec má výšku ${vys}.`}>
      {G}
      {st.map((x, i) => (
        <polygon key={i} points={bodyS(x.body.map((q) => m.M(pohled.P(q))))} class={`${x.cls} ot-hrana-l`} />
      ))}
      {sipky && (
        <>
          <text x={f(zp[0])} y={f(zp[1] + 20)} text-anchor="middle" class="ot-jmeno">
            ↑ zepředu
          </text>
          <text x={f(bo[0] + 6)} y={f(bo[1] + 5)} class="ot-jmeno">
            ← zprava
          </text>
        </>
      )}
    </Svg>
  );
}

// ---------------------------------------------------------------------------
// Plán a pohledy

export function PlanStavby({ plan, k = 34 }: { plan: Plan; k?: number }) {
  const [r, s] = [plan.length, plan[0].length];
  const w = Math.max(s * k + 4, 90);
  const x0 = (w - s * k) / 2;
  return (
    <Svg w={w} h={r * k + 26} popis={`Plán stavby, řady odzadu dopředu: ${plan.map((x) => x.join(', ')).join('; ')}.`}>
      {plan.map((x, i) =>
        x.map((v, j) => (
          <g key={`${i}-${j}`}>
            <rect x={x0 + j * k} y={2 + i * k} width={k} height={k} class={`${v ? 'ot-horni' : 'opr-prazdne'} ot-hrana-l`} />
            <text x={x0 + (j + 0.5) * k} y={2 + (i + 0.5) * k + 5} text-anchor="middle" class="ot-cislo">
              {v || ''}
            </text>
          </g>
        )),
      )}
      <text x={w / 2} y={r * k + 20} text-anchor="middle" class="ot-jmeno">
        ↑ zepředu
      </text>
    </Svg>
  );
}

const slovy = (m: Mriz) => m.map((x) => x.map((v) => (v ? 'plný' : 'prázdný')).join(', ')).join('; ');
/** Jeden pohled ze čtverečků: prázdná místa tečkovaně, jen vybarvené mají obrys. */
export function Pohled2({ m, smer, k = 26, x = 0, y = 0 }: { m: Mriz; smer: Smer; k?: number; x?: number; y?: number }) {
  return (
    <>
      {m.flatMap((rada, i) =>
        rada.map((v, j) => (v ? <rect key={`${i}-${j}`} x={f(x + j * k)} y={f(y + i * k)} width={f(k)} height={f(k)} class={`${TRIDA[smer]} ot-hrana-l`} /> : null)),
      )}
    </>
  );
}

export function PohledyStavby({ o, k = 26 }: { o: ObrazekPohledu; k?: number }) {
  const dane = (['bokorys', 'narys', 'bokorysZleva', 'pudorys'] as Smer[]).filter((s) => o[s]);
  const nad = 20;
  if (dane.length === 1) {
    const m = o[dane[0]]!;
    const w = Math.max(m[0].length * k + 8, o.bezPopisku ? 0 : 84);
    return (
      <Svg w={w} h={m.length * k + 8 + (o.bezPopisku ? 0 : nad)} popis={`${o.bezPopisku ? 'Obrázek' : NAZEV_POHLEDU[dane[0]]} ze čtverečků, řádky shora: ${slovy(m)}.`}>
        {!o.bezPopisku && (
          <text x={f(w / 2)} y="14" text-anchor="middle" class="ot-jmeno">
            {NAZEV_POHLEDU[dane[0]]}
          </text>
        )}
        <Pohled2 m={m} smer={dane[0]} k={k} x={(w - m[0].length * k) / 2} y={o.bezPopisku ? 4 : nad + 4} />
      </Svg>
    );
  }
  // sdružené pohledy: bokorys zprava vlevo, zleva vpravo, půdorys pod nárysem
  const mez = 34;
  const S = (s: Smer) => (o[s] ? Math.max(o[s]![0].length * k, 62) : 0);
  const V = Math.max(...(['bokorys', 'narys', 'bokorysZleva'] as Smer[]).map((s) => o[s]?.length ?? 0)) * k;
  const xb = 4;
  const xn = xb + (o.bokorys ? S('bokorys') + mez : 0);
  const sn = Math.max(S('narys'), S('pudorys'));
  const xl = xn + sn + mez;
  const w = (o.bokorysZleva ? xl + S('bokorysZleva') : xn + sn) + 4;
  const y0 = nad + 4;
  const yp = y0 + V + 30;
  const h = o.pudorys ? yp + o.pudorys.length * k + 4 : y0 + V + 4;
  const X: Record<Smer, number> = { bokorys: xb, narys: xn, bokorysZleva: xl, pudorys: xn };
  return (
    <Svg w={w} h={h} popis={dane.map((s) => `${NAZEV_POHLEDU[s]}, řádky shora: ${slovy(o[s]!)}`).join('. ')}>
      {dane.map((s) => {
        const m = o[s]!;
        const y = s === 'pudorys' ? yp : y0 + V - m.length * k;
        return (
          <g key={s}>
            <text x={f(X[s])} y={f(s === 'pudorys' ? yp - 7 : 14)} class="ot-jmeno">
              {NAZEV_POHLEDU[s]}
            </text>
            <Pohled2 m={m} smer={s} k={k} x={X[s]} y={y} />
          </g>
        );
      })}
    </Svg>
  );
}

/** Pohled na základní těleso přesně zepředu, shora nebo z boku. */
function pohledTelesa(z: TelesoZ, s: Smer) {
  const p = POHLEDY[s];
  if (z.druh === 'koule') return { obal: [[-z.r, -z.r], [z.r, z.r]] as Bod[], kresli: (M: (b: Bod) => Bod, k: number) => <circle cx={f(M([0, 0])[0])} cy={f(M([0, 0])[1])} r={f(z.r * k)} class={`${TRIDA[s]} ot-hrana-l`} /> };
  const S = stredTelesa(z);
  const P = (q: V3): Bod => p.P([q[0] - S[0], q[1] - S[1], q[2] - S[2]]);
  const T = teleso(z);
  const K = nakresli(T, p);
  const vid = K.hrany.filter((h) => h.vidi).map((h) => [P(h.a), P(h.b)] as [Bod, Bod]);
  // skrytá hrana se kreslí čárkovaně jen tam, kde nesplývá s viditelnou
  const naCare = (q: Bod) => vid.some(([a, b]) => Math.abs(Math.hypot(q[0] - a[0], q[1] - a[1]) + Math.hypot(q[0] - b[0], q[1] - b[1]) - Math.hypot(a[0] - b[0], a[1] - b[1])) < 1e-3);
  const skr = K.hrany.filter((h) => !h.vidi).map((h) => [P(h.a), P(h.b)] as [Bod, Bod]).filter(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-6 && !naCare([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]));
  return {
    obal: T.vrcholy.map(P),
    kresli: (M: (b: Bod) => Bod) => (
      <>
        {K.steny.filter((x) => x.vidi).map((x) => (
          <polygon key={`s${x.i}`} points={bodyS(x.body.map((q) => M(P(q))))} class={`${TRIDA[s]}${T.hladke && x.cast === 'plast' ? ` opr-spoj-${s}` : ''}`} />
        ))}
        {skr.map(([a, b], i) => (
          <Usecka key={`h${i}`} a={M(a)} b={M(b)} cls="ot-skryta" />
        ))}
        {vid.map(([a, b], i) => (
          <Usecka key={`v${i}`} a={M(a)} b={M(b)} cls="ot-hrana-l" />
        ))}
        {z.druh === 'kuzel' && s === 'pudorys' && <circle cx={f(M([0, 0])[0])} cy={f(M([0, 0])[1])} r="2.6" class="ok-stred" />}
      </>
    ),
  };
}

export function PohledyTelesa({ o, vel = 96 }: { o: ObrazekPohleduTelesa; vel?: number }) {
  const P = o.smery.map((s) => ({ s, p: pohledTelesa(o.teleso, s) }));
  const roz = P.map(({ p }) => Math.max(...[0, 1].map((i) => Math.max(...p.obal.map((b) => b[i])) - Math.min(...p.obal.map((b) => b[i])))));
  const k = vel / Math.max(...roz);
  return (
    <div class="opr-rada">
      {P.map(({ s, p }) => {
        const m = platno(p.obal, 1e6, 1e6, [5, 5, 5, 5], k);
        return (
          <div key={s} class="opr-pohled">
            <Svg w={m.w} h={m.h} popis={`${o.bezPopisku ? 'Pohled na těleso' : NAZEV_POHLEDU[s]}.`}>
              {p.kresli(m.M, m.k)}
            </Svg>
            {!o.bezPopisku && <span>{NAZEV_POHLEDU[s]}</span>}
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Těleso s řezem

const TRIDA_CASTI = (z: TelesoZ, i: number, n: number) => {
  if (z.druh === 'kvadr') return i === 0 || i === 5 ? 'ot-horni' : i === 1 || i === 3 ? 'ot-predni' : 'ot-bocni';
  if (i === 0 || ((z.druh === 'hranol' || z.druh === 'valec') && i === n - 1)) return 'ot-horni';
  return z.druh === 'valec' || z.druh === 'kuzel' ? 'ot-predni' : i % 2 ? 'ot-predni' : 'ot-bocni';
};

/** Těleso (a řez) do daného měřítka; body v prostoru posune tak, aby střed tělesa byl v počátku. */
export function KresbaTelesa({ z, rovina, pohled, M, k }: { z: TelesoZ; rovina?: Rovina; pohled: Pohled; M: (b: Bod) => Bod; k: number }) {
  const S = stredTelesa(z);
  const P = (q: V3): Bod => M(pohled.P([q[0] - S[0], q[1] - S[1], q[2] - S[2]]));
  const T = teleso(z);
  const x = rovina ? rez(T, rovina) : null;
  const casti: ComponentChildren[] = [];
  if (z.druh === 'koule') {
    const O = M([0, 0]);
    casti.push(<circle key="k" cx={f(O[0])} cy={f(O[1])} r={f(z.r * k)} class="ot-predni ot-hrana-l" />);
    if (!x) casti.push(<ellipse key="r" cx={f(O[0])} cy={f(O[1])} rx={f(z.r * k)} ry={f(z.r * k * Math.abs(pohled.k[2]))} class="ot-skryta" fill="none" />);
    if (x) {
      const vidi = x.body.map((b) => skal([b[0] - S[0], b[1] - S[1], b[2] - S[2]], pohled.k) > 0);
      casti.push(<polygon key="p" points={bodyS(x.body.map(P))} class="opr-rez" />);
      x.body.forEach((b, i) => casti.push(<Usecka key={`x${i}`} a={P(b)} b={P(x.body[(i + 1) % x.body.length])} cls={vidi[i] ? 'opr-rez-hrana' : 'opr-rez-skryta'} />));
    }
    return <>{casti}</>;
  }
  const K = nakresli(T, pohled);
  K.steny.filter((s) => s.vidi).forEach((s) => casti.push(<polygon key={`s${s.i}`} points={bodyS(s.body.map(P))} class={`${TRIDA_CASTI(z, s.i, T.steny.length)}${T.hladke && s.cast === 'plast' ? ' opr-spoj' : ''}`} />));
  K.hrany.filter((h) => !h.vidi).forEach((h, i) => casti.push(<Usecka key={`h${i}`} a={P(h.a)} b={P(h.b)} cls="ot-skryta" />));
  if (x) casti.push(<polygon key="p" points={bodyS(x.body.map(P))} class="opr-rez" />);
  K.hrany.filter((h) => h.vidi).forEach((h, i) => casti.push(<Usecka key={`v${i}`} a={P(h.a)} b={P(h.b)} cls="ot-hrana-l" />));
  if (x)
    x.body.forEach((b, i) => {
      const s = x.steny[i];
      casti.push(<Usecka key={`x${i}`} a={P(b)} b={P(x.body[(i + 1) % x.body.length])} cls={s >= 0 && !K.steny[s].vidi ? 'opr-rez-skryta' : 'opr-rez-hrana'} />);
    });
  return <>{casti}</>;
}

/** Obrys tělesa v daném pohledu (pro měřítko). */
export function obalTelesa(z: TelesoZ, p: Pohled): Bod[] {
  if (z.druh === 'koule') return [[-z.r, -z.r], [z.r, z.r]];
  const S = stredTelesa(z);
  return teleso(z).vrcholy.map((q) => p.P([q[0] - S[0], q[1] - S[1], q[2] - S[2]]));
}

export function SkutecnyRez({ z, rovina, maxW = 150, maxH = 150, k }: { z: TelesoZ; rovina: Rovina; maxW?: number; maxH?: number; k?: number }) {
  const x = rez(teleso(z), rovina);
  if (!x) return null;
  const b = skutecnyTvar(x.body, rovina).map(([u, w]) => [u, -w] as Bod);
  const m = platno(b, maxW, maxH, [6, 6, 6, 6], k);
  return (
    <Svg w={m.w} h={m.h} popis={`Řez ve skutečném tvaru: ${x.nazev}.`}>
      <polygon points={bodyS(b.map(m.M))} class="opr-rez opr-rez-hrana" />
    </Svg>
  );
}

const JMENA: Record<TelesoZ['druh'], string> = { kvadr: 'Kvádr', hranol: 'Hranol', jehlan: 'Jehlan', valec: 'Válec', kuzel: 'Kužel', koule: 'Koule' };
export function RezTelesa({ o, maxW = 200, maxH = 180 }: { o: ObrazekRezu; maxW?: number; maxH?: number }) {
  const p = vhodnyPohled(o.teleso);
  const m = platno(obalTelesa(o.teleso, p), maxW, maxH);
  const tel = (
    <Svg w={m.w} h={m.h} popis={`${JMENA[o.teleso.druh]}${o.rovina ? ' s vyznačeným řezem rovinou' : ''}.`}>
      <KresbaTelesa z={o.teleso} rovina={o.rovina} pohled={p} M={m.M} k={m.k} />
    </Svg>
  );
  if (!o.rovina || !o.tvar) return tel;
  return (
    <div class="opr-rada">
      <div class="opr-pohled">
        {tel}
        <span>těleso s řezem</span>
      </div>
      <div class="opr-pohled">
        <SkutecnyRez z={o.teleso} rovina={o.rovina} maxW={maxW * 0.85} maxH={maxH} k={m.k} />
        <span>řez ve skutečném tvaru</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Volné rovnoběžné promítání po krocích

export function Vrp({ o, maxW = 270, maxH = 210 }: { o: ObrazekVrp; maxW?: number; maxH?: number }) {
  const z = o.teleso;
  const krok = o.krok ?? 4;
  const [pa, pb, pc] = o.popisky ?? ['', '', ''];
  const mL = pc ? 14 + pc.replace(/_/g, '').length * 7.4 : 10;
  const mP = pb ? 16 + pb.length * 7.4 : 10;
  const okraj: [number, number, number, number] = [10, mP, pa ? 28 : 10, mL];
  const G: ComponentChildren[] = [];
  const cara = (kl: string, a: Bod, b: Bod, cls: string) => G.push(<Usecka key={kl} a={a} b={b} cls={cls} />);

  if (z.druh === 'valec' || z.druh === 'kuzel') {
    const ry = z.r * 0.36;
    const V = z.druh === 'valec';
    const m = platno([[-z.r, -z.v - (V ? ry : 0)], [z.r, ry]], maxW, maxH, okraj);
    const E = (y: number, kl: string, cls: string) => G.push(<ellipse key={kl} cx={f(m.M([0, 0])[0])} cy={f(m.M([0, y])[1])} rx={f(z.r * m.k)} ry={f(ry * m.k)} class={cls} />);
    const [L, P] = [m.M([-z.r, 0]), m.M([z.r, 0])];
    const [O, H] = [m.M([0, 0]), m.M([0, -z.v])];
    // tečny z vrcholu k elipse
    const ty = V ? 0 : (-ry * ry) / z.v;
    const tx = V ? z.r : z.r * Math.sqrt(1 - (ty / ry) ** 2);
    const [T1, T2] = [m.M([-tx, ty]), m.M([tx, ty])];
    const hot = krok >= 4;
    const oblouk = (zadni: boolean) => `M ${f(T1[0])} ${f(T1[1])} A ${f(z.r * m.k)} ${f(ry * m.k)} 0 ${zadni ? 0 : V ? 0 : 1} ${zadni ? 1 : 0} ${f(T2[0])} ${f(T2[1])}`;
    if (hot) {
      if (V) {
        const [H1, H2] = [m.M([-z.r, -z.v]), m.M([z.r, -z.v])];
        G.push(<path key="pl" d={`${oblouk(false)} L ${f(H2[0])} ${f(H2[1])} L ${f(H1[0])} ${f(H1[1])} Z`} class="ot-predni" />);
        E(-z.v, 'eh', 'ot-horni ot-hrana-l');
        cara('l', T1, H1, 'ot-hrana-l');
        cara('p', T2, H2, 'ot-hrana-l');
      } else {
        G.push(<path key="pl" d={`${oblouk(false)} L ${f(H[0])} ${f(H[1])} Z`} class="ot-predni" />);
        cara('l', T1, H, 'ot-hrana-l');
        cara('p', T2, H, 'ot-hrana-l');
      }
      G.push(<path key="z" d={oblouk(true)} fill="none" class="ot-skryta" />, <path key="pr" d={oblouk(false)} fill="none" class="ot-hrana-l" />);
      cara('v', O, H, 'ot-skryta');
    } else {
      E(0, 'e', 'opr-tenka-e');
      cara('d', L, P, krok === 1 ? 'op-zvyrazneni' : 'opr-tenka');
      if (krok >= 2) cara('v', O, H, krok === 2 ? 'op-zvyrazneni' : 'opr-tenka');
      if (krok >= 3 && V) E(-z.v, 'eh', 'opr-tenka-e');
      if (krok >= 3 && !V) {
        cara('l', T1, H, 'opr-tenka');
        cara('p', T2, H, 'opr-tenka');
      }
    }
    if (pa) G.push(<Popisek key="pa" x={O[0]} y={m.M([0, ry])[1] + 20} t={pa} />);
    if (pc && krok >= 2) G.push(<Popisek key="pc" x={L[0] - 6} y={(O[1] + H[1]) / 2 + 5} t={pc} anchor="end" />);
    return (
      <Svg w={m.w} h={m.h} popis={`Náčrt ${V ? 'válce' : 'kužele'}, krok ${krok}.`}>
        {G}
      </Svg>
    );
  }

  // hranatá tělesa; vada mění délku nebo úhel hloubkových hran
  const kosy = (q: V3): Bod => {
    const [d, u] = o.vada === 'delka' ? [1, 45] : o.vada === 'uhel' ? [0.5, 15] : [0.5, 45];
    const t = (u * Math.PI) / 180;
    return [q[0] + q[1] * d * Math.cos(t), -(q[2] + q[1] * d * Math.sin(t))];
  };
  const T = teleso(z);
  const m = platno(T.vrcholy.map(kosy), maxW, maxH, okraj);
  const P = (i: number) => m.M(kosy(T.vrcholy[i]));
  const n = T.casti.filter((c) => c === 'plast').length;
  const J = z.druh === 'jehlan';
  const hot = krok >= 4;
  const K = nakresli(T, VRP);
  if (hot) {
    K.steny.filter((s) => s.vidi).forEach((s) => G.push(<polygon key={`s${s.i}`} points={bodyS(T.steny[s.i].map(P))} class={TRIDA_CASTI(z, s.i, T.steny.length)} />));
    const vid = T.steny.map((_, i) => K.steny[i].vidi);
    hrany(T).forEach((h, i) => cara(`h${i}`, P(h.a), P(h.b), vid[h.steny[0]] || vid[h.steny[1]] || o.vada === 'skryte' ? 'ot-hrana-l' : 'ot-skryta'));
    if (J && o.popisky) cara('v', m.M(kosy([0, 0, 0])), P(4), 'ot-skryta');
  } else if (z.druh === 'kvadr') {
    // 0–3 dolní podstava zepředu zleva, 4–7 horní
    for (const [a, b] of [[0, 1], [1, 5], [5, 4], [4, 0]]) cara(`p${a}${b}`, P(a), P(b), krok === 1 ? 'op-zvyrazneni' : 'ot-hrana-l');
    if (krok >= 2) for (const [a, b] of [[0, 3], [1, 2], [5, 6], [4, 7]]) cara(`d${a}${b}`, P(a), P(b), krok === 2 ? 'op-zvyrazneni' : 'opr-tenka');
    if (krok >= 3) for (const [a, b] of [[3, 2], [2, 6], [6, 7], [7, 3]]) cara(`z${a}${b}`, P(a), P(b), 'op-zvyrazneni');
  } else {
    for (let i = 0; i < n; i++) cara(`p${i}`, P(i), P((i + 1) % n), krok === 1 ? 'op-zvyrazneni' : 'opr-tenka');
    const S = m.M(kosy([0, 0, 0]));
    if (J) {
      if (krok >= 2) for (const [a, b] of [[0, 2], [1, 3]]) cara(`u${a}`, P(a), P(b), krok === 2 ? 'op-zvyrazneni' : 'opr-tenka');
      if (krok >= 3) cara('v', S, P(4), 'op-zvyrazneni');
    } else {
      if (krok === 1) cara('vt', m.M(kosy([0, T.vrcholy[0][1], 0])), P(2), 'opr-tenka');
      if (krok >= 2) for (let i = 0; i < n; i++) cara(`b${i}`, P(i), P(i + n), krok === 2 ? 'op-zvyrazneni' : 'opr-tenka');
      if (krok >= 3) for (let i = 0; i < n; i++) cara(`h${i}`, P(n + i), P(n + ((i + 1) % n)), 'op-zvyrazneni');
    }
  }
  const [A, B] = [P(0), P(1)];
  // oblouček úhlu 45°, u krátkých hloubkových hran menší
  const rr = Math.min(24, 0.8 * Math.hypot(P(2)[0] - B[0], P(2)[1] - B[1]));
  if (pa) G.push(<Popisek key="pa" x={(A[0] + B[0]) / 2} y={A[1] + 20} t={pa} />);
  if (pb && (z.druh !== 'kvadr' || krok >= 2)) {
    const C = P(2);
    const t: Bod = z.druh === 'hranol' ? [Math.max(B[0], C[0]) + 6, Math.min(A[1], C[1]) + 12] : [Math.max((B[0] + C[0]) / 2 + 8, B[0] + rr + 5), Math.min((B[1] + C[1]) / 2 + 12, B[1] - 5)];
    G.push(<Popisek key="pb" x={t[0]} y={t[1]} t={pb} anchor="start" />);
  }
  // pravidlo 45° u hloubkové hrany, hned v kroku, kdy se rýsuje
  if (o.popisky && ((z.druh === 'kvadr' && krok === 2) || (J && krok === 1))) {
    cara('45v', B, [B[0] + rr + 8, B[1]], 'opr-tenka');
    G.push(<path key="45" d={`M ${f(B[0] + rr)} ${f(B[1])} A ${rr} ${rr} 0 0 0 ${f(B[0] + rr * Math.SQRT1_2)} ${f(B[1] - rr * Math.SQRT1_2)}`} class="ot-pravy" />, <text key="45t" x={f(B[0] + rr + 2)} y={f(B[1] + 16)} class="ot-jmeno">45°</text>);
  }
  if (pc && (z.druh === 'kvadr' || krok >= (J ? 3 : 2))) {
    const H = z.druh === 'kvadr' ? P(4) : J ? P(4) : P(n);
    G.push(<Popisek key="pc" x={A[0] - 7} y={(A[1] + H[1]) / 2 + 5} t={pc} anchor="end" />);
  }
  return (
    <Svg w={m.w} h={m.h} popis={`${JMENA[z.druh]} ve volném rovnoběžném promítání${hot ? '' : `, krok ${krok}`}${o.popisky ? `; popisky na obrázku ${o.popisky.filter(Boolean).join(', ').replace(/_/g, '')}` : ''}.`}>
      {G}
    </Svg>
  );
}

// ---------------------------------------------------------------------------
// Síť libovolného tělesa

export function Sit3({ o, maxW = 270, maxH = 230 }: { o: ObrazekSite3; maxW?: number; maxH?: number }) {
  const z = o.teleso;
  const S = plochaSit(z);
  const hl = z.druh === 'valec' || z.druh === 'kuzel';
  type Dil = { b: Bod[]; i: number };
  let dily: Dil[] = S.steny.map((b, i) => ({ b, i }));
  const N = dily.length;
  const n = S.casti.filter((c) => c === 'plast').length;
  const koren = S.strom.indexOf(-1);
  const stred = (b: Bod[]): Bod => [b.reduce((x, p) => x + p[0], 0) / b.length, b.reduce((x, p) => x + p[1], 0) / b.length];
  const deti = (i: number) => S.strom.flatMap((x, j) => (x === i && S.casti[j] === 'plast' ? [j] : []));
  if (o.vada === 'podstavy') {
    // horní podstavu překlopíme na stejnou stranu, kde je dolní, o dva díly pláště vedle
    const C = stred(dily[koren].b);
    const posun = hl ? 'r' in z ? 2.3 * z.r : 0 : (() => {
      let j = koren;
      for (let k = 0; k < (n > 3 ? 2 : 1); k++) j = deti(j).at(-1) ?? j;
      return stred(dily[j].b)[0] - C[0];
    })();
    dily = dily.map((d) => (d.i === N - 1 ? { ...d, b: d.b.map(([x, y]) => [x + posun, 2 * C[1] - y] as Bod) } : d));
  }
  const listy = S.strom.map((_, i) => i).filter((i) => S.casti[i] === 'plast' && !deti(i).length);
  if (o.vada === 'chybi') dily = dily.filter((d) => d.i !== (z.druh === 'valec' ? N - 1 : listy.at(-1)));
  if (o.vada === 'navic' && listy.length) {
    const [a, r] = [dily[listy.at(-1)!], dily[S.strom[listy.at(-1)!]]];
    const [ca, cr] = [stred(a.b), stred(r.b)];
    dily.push({ i: S.strom[listy.at(-1)!], b: a.b.map(([x, y]) => [x + ca[0] - cr[0], y + ca[1] - cr[1]] as Bod) });
  }
  const pl = dily.map((d) => ({ ...d, b: d.b.map(([x, y]) => [x, -y] as Bod) }));
  const m = platno(pl.flatMap((d) => d.b), maxW, maxH, [6, 6, 6, 6], 60);
  const G: ComponentChildren[] = [];
  if (hl) {
    // hladký plášť: obrys místo dílů
    const plast = pl.filter((d) => S.casti[d.i] === 'plast');
    plast.forEach((d) => G.push(<polygon key={`p${d.i}`} points={bodyS(d.b.map(m.M))} class="ot-predni opr-spoj" />));
    const spol = new Map<string, [Bod, Bod, number]>();
    plast.forEach((d) =>
      d.b.forEach((a, i) => {
        const b = d.b[(i + 1) % d.b.length];
        const kl = [a, b].map(([x, y]) => `${x.toFixed(4)};${y.toFixed(4)}`).map((s) => s.replace('-0.0000', '0.0000')).sort().join('|');
        spol.set(kl, [a, b, (spol.get(kl)?.[2] ?? 0) + 1]);
      }),
    );
    [...spol.values()].filter((x) => x[2] === 1).forEach(([a, b], i) => G.push(<Usecka key={`o${i}`} a={m.M(a)} b={m.M(b)} cls="ot-hrana-l" />));
    pl.filter((d) => S.casti[d.i] === 'podstava').forEach((d) => G.push(<polygon key={`k${d.i}`} points={bodyS(d.b.map(m.M))} class="ot-horni ot-hrana-l" />));
  } else pl.forEach((d, i) => G.push(<polygon key={`d${i}`} points={bodyS(d.b.map(m.M))} class={`${TRIDA_CASTI(z, d.i, N)} ot-hrana-l`} />));
  return (
    <Svg w={m.w} h={m.h} popis={`Síť z rovinných útvarů: ${pl.filter((d) => S.casti[d.i] === 'podstava').length}krát podstava a ${hl ? 'plášť v jednom kuse' : `${pl.filter((d) => S.casti[d.i] === 'plast').length}krát boční stěna`}.`}>
      {G}
    </Svg>
  );
}

// ---------------------------------------------------------------------------

export const jeObrazekPromitani = (o: ObrazekT) => !!(o.stavba || o.plan || o.pohledy || o.pohledyTelesa || o.rez || o.vrp || o.sit3 || o.nabidka);

/** Obrázky tématu 2.36 (volá je ObrazekTeleso). */
export default function ObrazekPromitani({ o, maly }: { o: ObrazekT; maly?: boolean }) {
  const mw = maly ? 130 : undefined;
  const casti: ComponentChildren[] = [];
  if (o.stavba) casti.push(<Stavba key="s" plan={o.stavba.plan} sipky={o.stavba.sipky} maxW={mw} maxH={maly ? 120 : undefined} />);
  if (o.plan) casti.push(<PlanStavby key="p" plan={o.plan} k={maly ? 26 : 34} />);
  if (o.pohledy) casti.push(<PohledyStavby key="v" o={o.pohledy} k={maly ? 24 : 26} />);
  if (o.pohledyTelesa) casti.push(<PohledyTelesa key="t" o={o.pohledyTelesa} vel={maly ? 84 : 96} />);
  if (o.rez) casti.push(<RezTelesa key="r" o={o.rez} maxW={mw} maxH={maly ? 120 : undefined} />);
  if (o.vrp) casti.push(<Vrp key="k" o={o.vrp} maxW={mw} maxH={maly ? 120 : undefined} />);
  if (o.sit3) casti.push(<Sit3 key="q" o={o.sit3} maxW={mw} maxH={maly ? 120 : undefined} />);
  if (o.nabidka)
    casti.push(
      <div key="n" class="opr-nabidka">
        {o.nabidka.map((x, i) => (
          <div key={i}>
            <b>{'ABCDEF'[i]}</b>
            <ObrazekPromitani o={x} maly />
          </div>
        ))}
      </div>,
    );
  return casti.length > 1 ? <div class="opr-rada">{casti}</div> : <>{casti}</>;
}
