// Obrázky k tématu 2.36: těleso počítané v souřadnicích (i s řezem), stavba z krychliček a její
// plán, pohledy vedle sebe, síť rozložená do roviny a náčrt po krocích. Vše počítá lib/pohledy.ts.

import type { VNode } from 'preact';
import {
  kresli, mesh, nacrt, nazevTelesa, plus3, rez, sikmo, sit, slozeni,
  type Bod, type Kresba, type ObrazekMesh, type ObrazekPohledu, type ObrazekStavby, type P3, type PlochaSite, type TelesoNacrt, type TelesoZ,
} from '../lib/pohledy';

const f = (x: number) => x.toFixed(1);
const pts = (b: Bod[]) => b.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
const cesta = (b: Bod[]) => (Math.hypot(b[0][0] - b[b.length - 1][0], b[0][1] - b[b.length - 1][1]) < 0.01 ? `M ${b.slice(0, -1).map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ')} Z` : `M ${b.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ')}`);

/** Měřítko a posun: body v rovině (y nahoru) na obrazovku. */
function platno(b: Bod[], maxW: number, maxH: number, okraj: number, k0 = Infinity) {
  const [xs, ys] = [b.map((p) => p[0]), b.map((p) => p[1])];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min((maxW - 2 * okraj) / (x1 - x0 || 1), (maxH - 2 * okraj) / (y1 - y0 || 1), k0);
  return { k, w: (x1 - x0) * k + 2 * okraj, h: (y1 - y0) * k + 2 * okraj, S: ([x, y]: Bod): Bod => [okraj + (x - x0) * k, okraj + (y1 - y) * k] };
}

/** Barva stěny podle toho, kam míří: nahoru, dopředu, do boku. */
function barva(n: P3, obla: boolean): string {
  if (obla) return 'ot-predni';
  if (Math.abs(n[2]) > 0.95) return 'ot-horni';
  return n[0] > 0.6 ? 'ot-bocni' : 'ot-predni';
}

export function TelesoSvg({ o, maxW = 270, maxH = 220 }: { o: ObrazekMesh; maxW?: number; maxH?: number }) {
  const { z } = o;
  const popis = `${nazevTelesa(z)[0].toUpperCase()}${nazevTelesa(z).slice(1)}${o.rez ? ' s vyznačeným řezem' : ''}${o.body ? `, vyznačené body ${o.body.map((b) => b.jm).join(', ')}` : ''}.`;
  if (z.druh === 'koule') {
    const R = Math.min(maxW, maxH) / 2 - 24;
    return (
      <svg viewBox={`0 0 ${2 * R + 16} ${2 * R + 16}`} style={{ maxWidth: `${2 * R + 16}px` }} role="img" aria-label={popis}>
        <circle cx={R + 8} cy={R + 8} r={R} class="ot-predni ot-hrana-l" />
        {o.rez && <ellipse cx={R + 8} cy={R + 8} rx={R} ry={R * 0.3} class="ot-rezplocha" />}
        <path d={`M 8 ${R + 8} A ${R} ${R * 0.3} 0 0 1 ${2 * R + 8} ${R + 8}`} fill="none" class="ot-skryta" />
        <path d={`M 8 ${R + 8} A ${R} ${R * 0.3} 0 0 0 ${2 * R + 8} ${R + 8}`} fill="none" class="ot-hrana-l" />
      </svg>
    );
  }
  const M = mesh(z);
  const { pr, d } = sikmo(z);
  const K = kresli(M, pr, d);
  const P = M.V.map(pr);
  const okraj = o.vrcholy || o.body || o.smery ? 24 : 8;
  const { w, h, S } = platno(P, maxW, maxH, okraj);
  const R = o.rez && rez(M, o.rez);
  const B = R?.body.map((p) => S(pr(p)));
  const T: Bod = S([P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length]);
  const n = z.druh === 'jehlan' ? z.n : 0;
  const jmena = z.druh === 'krychle' || z.druh === 'kvadr' ? 'ABCDEFGH'.split('') : n ? [...'ABCDEFGH'.slice(0, n), 'V'] : [];
  const dole = o.smery ? 18 : 0;
  const vpravo = o.smery ? 62 : 0;
  // jména bodů na svislých hranách krychle: vlevo od levých, vpravo od pravých hran
  const vedle = (p: Bod): [number, 'start' | 'end'] => (p[0] < T[0] ? [-7, 'end'] : [7, 'start']);
  return (
    <svg viewBox={`0 0 ${f(w + vpravo)} ${f(h + dole)}`} style={{ maxWidth: `${Math.round(w + vpravo)}px` }} role="img" aria-label={popis}>
      {M.S.map((s, i) => K.viditelna[i] && !o.plne && <polygon key={`s${i}`} points={pts(s.map((k) => S(P[k])))} class={`${barva(M.n[i], M.hladka[i])}${M.hladka[i] ? ' ot-svetlysev' : ''}`} />)}
      {K.cary.map((c, i) => c.skryta && <path key={`h${i}`} d={cesta(c.b.map(S))} fill="none" class={o.plne ? 'ot-hrana-l' : 'ot-skryta'} />)}
      {B && <polygon points={pts(B)} class="ot-rezplocha" />}
      {K.cary.map((c, i) => !c.skryta && <path key={`v${i}`} d={cesta(c.b.map(S))} fill="none" class="ot-hrana-l" />)}
      {B &&
        B.map((p, i) => {
          const q = B[(i + 1) % B.length];
          return <line key={`r${i}`} x1={f(p[0])} y1={f(p[1])} x2={f(q[0])} y2={f(q[1])} class={R!.steny[i] >= 0 && K.viditelna[R!.steny[i]] ? 'ot-rezcara' : 'ot-rezcara ot-rezskryta'} />;
        })}
      {o.usecky?.map(([a, b], i) => {
        const [p, q] = [S(pr(a)), S(pr(b))];
        const st = M.S.findIndex((s, k) => [a, b].every((x) => Math.abs(M.n[k][0] * (x[0] - M.V[s[0]][0]) + M.n[k][1] * (x[1] - M.V[s[0]][1]) + M.n[k][2] * (x[2] - M.V[s[0]][2])) < 1e-6));
        return <line key={`u${i}`} x1={f(p[0])} y1={f(p[1])} x2={f(q[0])} y2={f(q[1])} class={st >= 0 && K.viditelna[st] ? 'ot-rezcara' : 'ot-rezcara ot-rezskryta'} />;
      })}
      {o.vrcholy &&
        jmena.map((t, i) => {
          const p = S(P[i]);
          const l = Math.hypot(p[0] - T[0], p[1] - T[1]) || 1;
          // u krychle a kvádru leží D a F uvnitř obrysu: popisek patří mimo hrany, které z nich vycházejí
          const [dx, dy] = !n && t === 'D' ? [10, -9] : !n && t === 'F' ? [11, 11] : [((p[0] - T[0]) / l) * 13, ((p[1] - T[1]) / l) * 13];
          return (
            <text key={t} x={f(p[0] + dx)} y={f(p[1] + dy + 5)} text-anchor="middle" class="oo-vrchol">
              {t}
            </text>
          );
        })}
      {o.body?.map(({ p, jm }) => {
        const q = S(pr(p));
        const [dx, anchor] = vedle(q);
        return (
          <g key={jm}>
            <circle cx={f(q[0])} cy={f(q[1])} r="4" class="ot-bod" />
            <text x={f(q[0] + dx)} y={f(q[1] + 5)} text-anchor={anchor} class="op-nezname">
              {jm}
            </text>
          </g>
        );
      })}
      {o.smery && <Smery dole={h - 20} levo={S([Math.min(...P.map((p) => p[0])), 0])[0]} pravo={w - 18} vyska={T[1]} />}
    </svg>
  );
}

/** Šipky, odkud se díváme: zepředu a zprava. */
function Smery({ levo, dole, pravo, vyska }: { levo: number; dole: number; pravo: number; vyska: number }) {
  return (
    <g class="ot-smer">
      <path d={`M ${f(levo + 14)} ${f(dole + 20)} v -14 m -4 5 l 4 -5 l 4 5`} />
      <text x={f(levo + 24)} y={f(dole + 21)} text-anchor="start">
        zepředu
      </text>
      <path d={`M ${f(pravo + 20)} ${f(vyska)} h -14 m 5 -4 l -5 4 l 5 4`} />
      <text x={f(pravo + 24)} y={f(vyska + 5)} text-anchor="start">
        zprava
      </text>
    </g>
  );
}

/** Stavba z krychliček ve volném rovnoběžném promítání; vzadu se kreslí dřív, takže se krychličky správně zakryjí. */
export function StavbaSvg({ plan, maxW = 230, maxH = 190 }: { plan: number[][]; maxW?: number; maxH?: number }) {
  const { pr } = sikmo({ druh: 'krychle', a: 1 });
  const [sx, sy, sz] = [plan[0].length, plan.length, Math.max(1, ...plan.flat())];
  const roh = [pr([0, 0, 0]), pr([sx, 0, 0]), pr([sx, sy, 0]), pr([0, sy, 0]), pr([0, sy, sz]), pr([sx, sy, sz])];
  const { w, h, S } = platno(roh, maxW, maxH, 8, 44);
  const P = (x: number, y: number, z: number) => S(pr([x, y, z]));
  const prvky: VNode[] = [<polygon key="pod" points={pts([P(0, 0, 0), P(sx, 0, 0), P(sx, sy, 0), P(0, sy, 0)])} class="ot-otevreno ot-krychlicka" />];
  for (let y = sy - 1; y >= 0; y--)
    for (let x = 0; x < sx; x++)
      for (let z = 0; z < plan[sy - 1 - y][x]; z++)
        prvky.push(
          <g key={`${x},${y},${z}`}>
            <polygon points={pts([P(x, y, z), P(x + 1, y, z), P(x + 1, y, z + 1), P(x, y, z + 1)])} class="ot-predni ot-hrana-l" />
            <polygon points={pts([P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)])} class="ot-bocni ot-hrana-l" />
            <polygon points={pts([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)])} class="ot-horni ot-hrana-l" />
          </g>,
        );
  return (
    <svg viewBox={`0 0 ${f(w + 70)} ${f(h + 18)}`} style={{ maxWidth: `${Math.round(w + 70)}px` }} role="img" aria-label={`Stavba z krychliček. Počty odzadu dopředu: ${plan.map((r) => r.join(', ')).join('; ')}.`}>
      {prvky}
      <Smery levo={P(0, 0, 0)[0]} dole={h - 6} pravo={w - 8} vyska={P(sx, sy / 2, 0.5)[1]} />
    </svg>
  );
}

export function PlanStavby({ plan }: { plan: number[][] }) {
  const k = 34;
  const [w, h] = [plan[0].length * k + 4, plan.length * k + 4];
  return (
    <svg viewBox={`0 0 ${w} ${h + 22}`} style={{ maxWidth: `${w}px` }} role="img" aria-label={`Plán stavby, řádky odzadu dopředu: ${plan.map((r) => r.join(', ')).join('; ')}.`}>
      {plan.map((r, i) =>
        r.map((v, x) => (
          <g key={`${i}-${x}`}>
            <rect x={2 + x * k} y={2 + i * k} width={k} height={k} class={`${v ? 'ot-horni' : 'ot-otevreno'} ot-hrana-l`} />
            <text x={2 + (x + 0.5) * k} y={2 + (i + 0.5) * k + 5} text-anchor="middle" class="ot-cislo">
              {v}
            </text>
          </g>
        )),
      )}
      <text x={w / 2} y={h + 15} text-anchor="middle" class="ot-jmeno">
        vpředu
      </text>
    </svg>
  );
}

/** Kresby vedle sebe ve stejném měřítku. */
export function PohledySvg({ o, sirka = 112, trida = '' }: { o: ObrazekPohledu; sirka?: number; trida?: string }) {
  const rozmer = (K: Kresba) => {
    const b = [...K.plochy.flat(), ...K.cary.flatMap((c) => c.b)];
    const m = (i: 0 | 1) => Math.max(...b.map((p) => p[i])) - Math.min(...b.map((p) => p[i]));
    return Math.max(m(0), m(1));
  };
  const k = (sirka - 12) / Math.max(...o.kresby.map(rozmer));
  return (
    <div class="ot-pohledy">
      {o.kresby.map((K, i) => {
        const { w, h, S } = platno([...K.plochy.flat(), ...K.cary.flatMap((c) => c.b)], 999, 999, 6, k);
        return (
          <div key={i} class={`ot-pohled ${trida}`}>
            <svg viewBox={`0 0 ${f(w)} ${f(h)}`} style={{ width: `${Math.round(w)}px` }} role="img" aria-label={`Obrázek ${o.popisky[i]}`}>
              {K.plochy.map((p, j) => (
                <polygon key={`p${j}`} points={pts(p.map(S))} class="ot-predni" />
              ))}
              {K.cary.map((c, j) => (
                <path key={`c${j}`} d={cesta(c.b.map(S))} fill="none" class={c.skryta ? 'ot-skryta' : 'ot-hrana-l'} />
              ))}
              {K.body?.map((p, j) => (
                <circle key={`b${j}`} cx={f(S(p)[0])} cy={f(S(p)[1])} r="2.6" class="ot-tecka" />
              ))}
            </svg>
            <span>{o.popisky[i]}</span>
          </div>
        );
      })}
    </div>
  );
}

const tridaPlochy = (p: PlochaSite, i: number) => (p.podstava ? 'ot-horni' : p.obla ? 'ot-predni' : i % 2 ? 'ot-bocni' : 'ot-predni');
/** Strany, které jsou opravdu vidět jako čára (ne spoje mezi dílky oblého pláště). */
const caryPlochy = (p: PlochaSite, b: Bod[]) => b.flatMap((q, i) => (p.svy?.[i] ? [] : [[q, b[(i + 1) % b.length]] as [Bod, Bod]]));

export function SitTelesaSvg({ z, maxW = 280, maxH = 250 }: { z: TelesoZ; maxW?: number; maxH?: number }) {
  const s = sit(z);
  const P = s.map((p) => p.body.map(([x, y]) => [x, y] as Bod));
  const { w, h, S } = platno(P.flat(), maxW, maxH, 6);
  return (
    <svg viewBox={`0 0 ${f(w)} ${f(h)}`} style={{ maxWidth: `${Math.round(w)}px` }} role="img" aria-label="Síť tělesa rozložená do roviny.">
      {s.map((p, i) => (
        <polygon key={i} points={pts(P[i].map(S))} class={`${tridaPlochy(p, i)}${p.obla ? ' ot-svetlysev' : ''}`} />
      ))}
      {s.map((p, i) => (
        <path key={`c${i}`} d={caryPlochy(p, P[i].map(S)).map(([a, b]) => `M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])}`).join(' ')} class="ot-hrana-l" />
      ))}
    </svg>
  );
}

/** Síť složená z části t (0 rozložená, 1 hotové těleso) při pohledu shora pod úhlem, otočená o yaw stupňů. */
export function SkladaniSvg({ s, t, yaw, popisky, maxW = 330, maxH = 260 }: { s: PlochaSite[]; t: number; yaw: number; popisky?: string[]; maxW?: number; maxH?: number }) {
  const [c, si] = [Math.cos((yaw * Math.PI) / 180), Math.sin((yaw * Math.PI) / 180)];
  const [cp, sp] = [Math.cos((40 * Math.PI) / 180), Math.sin((40 * Math.PI) / 180)];
  const stred = teziste(slozeni(s, 0).flat());
  const kam = ([x, y, z]: P3): P3 => {
    const [a, b] = [x - stred[0], y - stred[1]];
    const y2 = -a * si + b * c;
    return [a * c + b * si, z * cp + y2 * sp, y2 * cp - z * sp];
  };
  // měřítko podle rozložené sítě ve všech natočeních, aby se obrázek při skládání nehýbal
  const plocho = slozeni(s, 0).flat();
  const R = Math.max(...plocho.map((p) => Math.hypot(p[0] - stred[0], p[1] - stred[1])));
  const vyska = Math.max(...[0.5, 0.75, 1].flatMap((u) => slozeni(s, u).flat().map((p) => p[2])));
  const { w, h, S } = platno([[-R, -R * sp], [R, Math.max(R * sp, vyska * cp + R * 0.35)]], maxW, maxH, 8);
  const plochy = slozeni(s, t).map((b, i) => {
    const q = b.map(kam);
    return { i, q, hl: q.reduce((a, p) => a + p[2], 0) / q.length };
  });
  plochy.sort((a, b) => b.hl - a.hl);
  // obrys oblého pláště: spoj dvou dílků, z nichž jeden je přivrácený a druhý odvrácený
  const strana = (q: P3[]) => q.reduce((a, p, j) => a + p[0] * q[(j + 1) % q.length][1] - q[(j + 1) % q.length][0] * p[1], 0);
  const spoje = new Map<string, number>();
  const obrysy = plochy.map(({ i, q }) =>
    q.flatMap((a, j) => {
      if (!s[i].obla || !s[i].svy?.[j]) return [];
      const e = q[(j + 1) % q.length];
      const klic = [a, e].map((x) => x.map((y) => (Math.round(y * 1e4) || 0)).join()).sort().join(' ');
      const jina = spoje.get(klic);
      spoje.set(klic, strana(q));
      return jina !== undefined && jina * strana(q) < 0 ? [[S([a[0], a[1]]), S([e[0], e[1]])] as [Bod, Bod]] : [];
    }),
  );
  return (
    <svg viewBox={`0 0 ${f(w)} ${f(h)}`} style={{ maxWidth: `${Math.round(w)}px` }} class="mo-svg" role="img" aria-label={`Síť složená z ${Math.round(t * 100)} procent.`}>
      {plochy.map(({ i, q }, poradi) => {
        const b = q.map((p) => S([p[0], p[1]]));
        const m: Bod = [b.reduce((a, p) => a + p[0], 0) / b.length, b.reduce((a, p) => a + p[1], 0) / b.length];
        return (
          <g key={i}>
            <polygon points={pts(b)} class={`${tridaPlochy(s[i], i)}${s[i].obla ? ' ot-svetlysev' : ''} ot-pruhl`} />
            <path d={[...caryPlochy(s[i], b), ...obrysy[poradi]].map(([a, e]) => `M ${f(a[0])} ${f(a[1])} L ${f(e[0])} ${f(e[1])}`).join(' ')} class="ot-hrana-l" />
            {popisky?.[i] && (
              <text x={f(m[0])} y={f(m[1] + 5)} text-anchor="middle" class="ot-cislo">
                {popisky[i]}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
const teziste = (b: P3[]): P3 => b.reduce((a, p) => plus3(a, p.map((x) => x / b.length) as P3), [0, 0, 0] as P3);

export function NacrtSvg({ z, krok, maxW = 270, maxH = 220 }: { z: TelesoNacrt; krok: number; maxW?: number; maxH?: number }) {
  const k = nacrt(z);
  const { w, h, S } = platno(k.flatMap((x) => x.cary.flatMap((c) => c.b)), maxW, maxH, 10);
  const x = k[Math.min(krok, k.length - 1)];
  return (
    <svg viewBox={`0 0 ${f(w)} ${f(h)}`} style={{ maxWidth: `${Math.round(w)}px` }} class="mo-svg" role="img" aria-label={`Náčrt tělesa, krok ${krok + 1} z ${k.length}.`}>
      {x.cary.map((c, i) => (
        <path key={i} d={cesta(c.b.map(S))} fill="none" class={c.pomocna ? `ot-pomocna${c.nova ? ' ot-nova' : ''}` : c.skryta ? 'ot-skryta' : c.nova ? 'ot-hrana-l ot-nova' : 'ot-hrana-l'} />
      ))}
    </svg>
  );
}

export function ObrStavby({ o }: { o: ObrazekStavby }) {
  return (
    <div class="ot-stavba">
      {o.jen !== 'plan' && <StavbaSvg plan={o.plan} />}
      {o.jen !== 'stavba' && <PlanStavby plan={o.plan} />}
    </div>
  );
}
