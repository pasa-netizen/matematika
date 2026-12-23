// Obrázky k podobnosti (téma 2.38): podobné trojúhelníky (kreslí ObrazekShodnost), dva obdélníky,
// měření výšky podle stínu nebo zrcadla a útvary ve čtvercové síti. Oba útvary jsou vždy ve stejném
// měřítku: na úzkém displeji se nezmenší jeden víc než druhý, ale dají se pod sebe.

import type { Bod, ObrazekPd } from '../lib/podobnost';
import ObrazekShodnost from './ObrazekShodnost';

const f = (x: number) => x.toFixed(1);

function Popisek({ x, y, t, kotva = 'middle' }: { x: number; y: number; t: string; kotva?: 'start' | 'middle' | 'end' }) {
  return (
    <text x={f(x)} y={f(y)} text-anchor={kotva} class={t.includes('?') ? 'otr-popisek otr-nezname' : 'otr-popisek'}>
      {t}
    </text>
  );
}

const sirkaTextu = (t: string) => t.length * 8 + 8;

export default function ObrazekPodobnost({ o }: { o: ObrazekPd }) {
  if (o.druh === 'troj') return <ObrazekShodnost o={o.o} />;
  if (o.druh === 'sit') return <Sit o={o} />;
  return (
    <>
      {o.druh === 'obdelniky' ? <Obdelniky o={o} /> : o.jak === 'stin' ? <Stin o={o} /> : <Zrcadlo o={o} />}
      {o.poznamka && <p class="obrazek-poznamka">{o.poznamka}</p>}
    </>
  );
}

function Obdelniky({ o }: { o: Extract<ObrazekPd, { druh: 'obdelniky' }> }) {
  const m = Math.min(170 / Math.max(o.a[0], o.b[0]), 170 / Math.max(o.a[1], o.b[1]));
  return (
    <div class="obrazek-shodnost-rada obrazek-rada-pevna" role="img" aria-label={`Dva obdélníky. První: ${o.popisky[0].join(' a ')}. Druhý: ${o.popisky[1].join(' a ')}.`}>
      {[o.a, o.b].map(([a, b], i) => {
        const [w, h] = [a * m, b * m];
        const [pa, pb] = o.popisky[i];
        const okraj = Math.max(6, (sirkaTextu(pa) - w) / 2);
        const sirka = Math.max(w + 2 * okraj, okraj + w + sirkaTextu(pb) + 4);
        return (
          <figure key={i} class="obrazek-trojuhelnik obrazek-shodnost" style={{ width: `${Math.round(sirka)}px` }}>
            <svg viewBox={`0 0 ${f(sirka)} ${f(h + 30)}`} aria-hidden="true">
              <rect x={f(okraj)} y="4" width={f(w)} height={f(h)} class={`opd-obdelnik ${i ? 'opd-b' : 'opd-a'}`} />
              <Popisek x={okraj + w / 2} y={h + 22} t={pa} />
              <Popisek x={okraj + w + 6} y={h / 2 + 9} t={pb} kotva="start" />
            </svg>
            {o.titulky && <figcaption>{o.titulky[i]}</figcaption>}
          </figure>
        );
      })}
    </div>
  );
}

/** Oblouk úhlu mezi zemí a paprskem ve vrcholu [x; y]; smer −1: paprsek míří doleva nahoru. */
function uhel(x: number, y: number, v: number, s: number, smer: 1 | -1) {
  const d = Math.hypot(v, s);
  const R = Math.max(14, Math.min(24, s * 0.3));
  return `M ${f(x + smer * R)} ${f(y)} A ${R} ${R} 0 0 ${smer < 0 ? 1 : 0} ${f(x + (smer * R * s) / d)} ${f(y - (R * v) / d)}`;
}

function Stin({ o }: { o: Extract<ObrazekPd, { druh: 'vyska' }> }) {
  const m = Math.min(165 / Math.max(...o.s), 175 / Math.max(...o.v));
  return (
    <div class="obrazek-shodnost-rada obrazek-rada-pevna" role="img" aria-label={`Dva svislé předměty a jejich stíny. První: výška ${o.popisky[0][0]}, stín ${o.popisky[0][1]}. Druhý: výška ${o.popisky[1][0]}, stín ${o.popisky[1][1]}. Sluneční paprsky svírají se zemí stejný úhel.`}>
      {[0, 1].map((i) => {
        const [v, s] = [o.v[i] * m, o.s[i] * m];
        const [pv, ps] = o.popisky[i];
        const x = sirkaTextu(pv) + 6;
        const y = v + 10;
        const sirka = x + Math.max(s + 12, s / 2 + sirkaTextu(ps) / 2);
        return (
          <figure key={i} class="obrazek-trojuhelnik obrazek-shodnost" style={{ width: `${Math.round(sirka)}px` }}>
            <svg viewBox={`0 0 ${f(sirka)} ${f(y + 28)}`} aria-hidden="true">
              <polygon points={`${f(x)},${f(y)} ${f(x + s)},${f(y)} ${f(x)},${f(y - v)}`} class={i ? 'osh-vypln-b' : 'osh-vypln-a'} />
              <line x1={f(x - 14)} y1={f(y)} x2={f(x + s + 10)} y2={f(y)} class="opd-zeme" />
              <line x1={f(x)} y1={f(y + 2)} x2={f(x + s)} y2={f(y + 2)} class="opd-stin" />
              <line x1={f(x)} y1={f(y - v)} x2={f(x + s)} y2={f(y)} class="opd-paprsek" />
              <path d={uhel(x + s, y, v, s, -1)} class="opd-uhel" />
              <path d={`M ${f(x + 10)} ${f(y)} v -10 h -10`} class="opd-uhel" />
              <line x1={f(x)} y1={f(y)} x2={f(x)} y2={f(y - v)} class="opd-predmet" />
              <Popisek x={x - 8} y={y - v / 2 + 5} t={pv} kotva="end" />
              <Popisek x={x + s / 2} y={y + 23} t={ps} />
            </svg>
          </figure>
        );
      })}
    </div>
  );
}

function Zrcadlo({ o }: { o: Extract<ObrazekPd, { druh: 'vyska' }> }) {
  const m = Math.min(190 / (o.s[0] + o.s[1]), 170 / Math.max(...o.v));
  const [[pa, sa], [pb, sb]] = o.popisky;
  const [vA, vB, sA, sB] = [o.v[0] * m, o.v[1] * m, o.s[0] * m, o.s[1] * m];
  const xA = sirkaTextu(pa) + 6;
  const xZ = xA + sA;
  const xB = xZ + sB;
  const y = Math.max(vA, vB) + 10;
  const sirka = xB + sirkaTextu(pb) + 8;
  return (
    <div class="obrazek-trojuhelnik obrazek-shodnost" style={{ maxWidth: `${Math.round(sirka)}px` }}>
      <svg viewBox={`0 0 ${f(sirka)} ${f(y + 30)}`} role="img" aria-label={`Zrcátko na zemi. Oči ve výšce ${pa}, ${sa} od zrcátka. Předmět vysoký ${pb}, ${sb} od zrcátka. Paprsek se odráží pod stejným úhlem.`}>
        <polygon points={`${f(xZ)},${f(y)} ${f(xA)},${f(y)} ${f(xA)},${f(y - vA)}`} class="osh-vypln-a" />
        <polygon points={`${f(xZ)},${f(y)} ${f(xB)},${f(y)} ${f(xB)},${f(y - vB)}`} class="osh-vypln-b" />
        <line x1={f(xA - 12)} y1={f(y)} x2={f(xB + 12)} y2={f(y)} class="opd-zeme" />
        <line x1={f(xZ - 8)} y1={f(y + 1)} x2={f(xZ + 8)} y2={f(y + 1)} class="opd-zrcadlo" />
        <polyline points={`${f(xA)},${f(y - vA)} ${f(xZ)},${f(y)} ${f(xB)},${f(y - vB)}`} class="opd-paprsek" fill="none" />
        <path d={uhel(xZ, y, vA, sA, -1)} class="opd-uhel" />
        <path d={uhel(xZ, y, vB, sB, 1)} class="opd-uhel" />
        <line x1={f(xA)} y1={f(y)} x2={f(xA)} y2={f(y - vA)} class="opd-predmet" />
        <line x1={f(xB)} y1={f(y)} x2={f(xB)} y2={f(y - vB)} class="opd-predmet" />
        <Popisek x={xA - 8} y={y - vA / 2 + 5} t={pa} kotva="end" />
        <Popisek x={xB + 8} y={y - vB / 2 + 5} t={pb} kotva="start" />
        <Popisek x={Math.min(xA + sA / 2, xZ - sirkaTextu(sa) / 2)} y={y + 22} t={sa} />
        <Popisek x={Math.max(xZ + sB / 2, xZ + sirkaTextu(sb) / 2)} y={y + 22} t={sb} />
      </svg>
    </div>
  );
}

function Sit({ o }: { o: Extract<ObrazekPd, { druh: 'sit' }> }) {
  const d = 19;
  const [w, h] = [o.sirka * d, o.vyska * d];
  const S = ([x, y]: Bod) => `${f(x * d)},${f(h - y * d)}`;
  const cary = [];
  for (let i = 0; i <= o.sirka; i++) cary.push(<line key={`s${i}`} x1={i * d} y1="0" x2={i * d} y2={h} class="opd-sit" />);
  for (let i = 0; i <= o.vyska; i++) cary.push(<line key={`v${i}`} x1="0" y1={i * d} x2={w} y2={i * d} class="opd-sit" />);
  const rozmer = (body: Bod[], q: 0 | 1) => Math.max(...body.map((b) => b[q])) - Math.min(...body.map((b) => b[q]));
  return (
    <div class="obrazek-trojuhelnik obrazek-shodnost" style={{ maxWidth: `${w + 2}px` }}>
      <svg viewBox={`-1 -1 ${w + 2} ${h + 2}`} role="img" aria-label={`Útvary ve čtvercové síti, šířka a výška v dílcích: ${o.utvary.map((u) => `${u.jmeno} ${rozmer(u.body, 0)} a ${rozmer(u.body, 1)}`).join(', ')}.`}>
        {cary}
        {o.utvary.map((u) => (
          <polygon key={u.jmeno} points={u.body.map(S).join(' ')} class={`opd-obdelnik ${u.vzor ? 'opd-a' : 'opd-b'}`} />
        ))}
        {o.utvary.map((u) => {
          const xs = u.body.map((b) => b[0]);
          return (
            <text key={u.jmeno} x={f(((Math.min(...xs) + Math.max(...xs)) / 2) * d)} y={f(h - Math.min(...u.body.map((b) => b[1])) * d + 15)} text-anchor="middle" class="otr-jmeno">
              {u.jmeno}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
