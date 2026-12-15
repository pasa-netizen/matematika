// Číselná osa s vyznačeným řešením nerovnice (téma 2.54): u hranice plné kolečko (číslo do řešení
// patří, ≤ a ≥) nebo prázdné (nepatří, < a >), řešení jako tlustá čára se šipkou k nekonečnu;
// v oboru přirozených a celých čísel jednotlivé body (1. ZŠ Ostrava-Slovanka, ZŠ Borovice).
import { SvgZlomek, textCisla } from './OsaRacionalni';
import { celaVMnozine, type Mnozina, type Obor } from '../lib/nerovnice';
import type { Zlomek } from '../lib/zlomky';

/** Rozpracované řešení při kreslení na ose: hranice, kolečko a směr (každé může chybět). */
export interface NavrhOsy {
  h: number | null;
  plne: boolean | null;
  smer: 'L' | 'P' | null;
}

interface Props {
  od: number;
  do: number;
  m?: Mnozina;
  obor?: Obor;
  navrh?: NavrhOsy;
  popis: string;
  /** kliknutí vrátí nejbližší celé číslo */
  onKlik?: (n: number) => void;
  /** barva řešení (výchozí var(--accent)) */
  barva?: string;
  /** další body s popiskem (interaktivní model) */
  body?: { v: number; barva: string; text?: string; dole?: boolean }[];
}

const W = 360;
const OKRAJ = 22;
const Y = 46;

export default function OsaNerovnice({ od, do: doo, m, obor = 'R', navrh, popis, onKlik, barva = 'var(--accent)', body = [] }: Props) {
  const x = (v: number) => OKRAJ + ((v - od) / (doo - od)) * (W - 2 * OKRAJ);
  const cele = Array.from({ length: doo - od + 1 }, (_, i) => od + i);
  const krok = doo - od > 24 ? 4 : doo - od > 14 ? 2 : 1;
  const hv = (z: Zlomek) => z.c / z.j;
  const kresby: preact.JSX.Element[] = [];
  const zlomky: Zlomek[] = [];
  const kolecko = (v: number, plne: boolean | null, k: string) =>
    kresby.push(
      <circle
        key={k}
        cx={x(v)}
        cy={Y}
        r="7"
        fill={plne ? barva : 'var(--bg-elev)'}
        stroke={plne === null ? 'var(--ink-3)' : barva}
        stroke-width="3"
        stroke-dasharray={plne === null ? '3 3' : undefined}
      />,
    );
  const cara = (a: number, b: number, k: string) => kresby.push(<line key={k} x1={a} x2={b} y1={Y} y2={Y} stroke={barva} stroke-width="7" stroke-linecap="butt" opacity="0.9" />);
  const sipka = (vpravo: boolean, k: string) =>
    kresby.push(<path key={k} d={vpravo ? `M ${W - 4} ${Y} l -14 -9 l 0 18 z` : `M 4 ${Y} l 14 -9 l 0 18 z`} fill={barva} />);

  if (navrh) {
    if (navrh.h !== null && navrh.smer) {
      cara(x(navrh.h), navrh.smer === 'P' ? W - 16 : 16, 'nc');
      sipka(navrh.smer === 'P', 'ns');
    }
    if (navrh.h !== null) kolecko(navrh.h, navrh.plne, 'nk');
  } else if (m && m.typ !== 'prazdna') {
    if (obor === 'R') {
      const a = m.typ === 'interval' && m.od ? x(hv(m.od)) : 16;
      const b = m.typ === 'interval' && m.do ? x(hv(m.do)) : W - 16;
      cara(a, b, 'c');
      if (m.typ === 'vse' || !m.od) sipka(false, 'sl');
      if (m.typ === 'vse' || !m.do) sipka(true, 'sp');
      if (m.typ === 'interval') {
        if (m.od) kolecko(hv(m.od), m.odV, 'ko');
        if (m.do) kolecko(hv(m.do), m.doV, 'kd');
      }
    } else {
      const c = celaVMnozine(m, obor);
      if (c) {
        const lo = Math.max(od, c.od ?? od);
        const hi = Math.min(doo, c.do ?? doo);
        for (let n = lo; n <= hi; n++) kresby.push(<circle key={`b${n}`} cx={x(n)} cy={Y} r="6" fill={barva} />);
        if (c.do === null || c.do > doo)
          kresby.push(
            <text key="tp" x={W - 10} y={Y - 12} text-anchor="end" font-size="18" font-weight="800" fill={barva}>
              …
            </text>,
          );
        if ((c.od === null || c.od < od) && obor === 'Z')
          kresby.push(
            <text key="tl" x={10} y={Y - 12} font-size="18" font-weight="800" fill={barva}>
              …
            </text>,
          );
      }
      // hranice jako slabé kolečko, ať je vidět, odkud se počítá
      if (m.typ === 'interval') {
        for (const [z, v] of [
          [m.od, m.odV],
          [m.do, m.doV],
        ] as [Zlomek | null, boolean][]) {
          if (z && z.j !== 1) kresby.push(<circle key={`h${hv(z)}`} cx={x(hv(z))} cy={Y} r="5" fill="none" stroke={v ? barva : 'var(--ink-3)'} stroke-width="1.5" stroke-dasharray="2 2" />);
        }
      }
    }
    if (m.typ === 'interval') for (const z of [m.od, m.do]) if (z && z.j !== 1) zlomky.push(z);
  }

  function klik(e: MouseEvent) {
    if (!onKlik) return;
    const svg = e.currentTarget as SVGSVGElement;
    const r = svg.getBoundingClientRect();
    const vx = ((e.clientX - r.left) / r.width) * W;
    const n = Math.round(od + ((vx - OKRAJ) / (W - 2 * OKRAJ)) * (doo - od));
    onKlik(Math.max(od, Math.min(doo, n)));
  }

  return (
    <svg class={`osa-nerovnice${onKlik ? ' osa-klik' : ''}`} viewBox={`0 0 ${W} ${Y + 34}`} role="img" aria-label={popis} onClick={onKlik ? klik : undefined}>
      {onKlik && <rect x="0" y="0" width={W} height={Y + 34} fill="transparent" />}
      <line x1={6} x2={W - 6} y1={Y} y2={Y} stroke="var(--ink-2)" stroke-width="2" />
      {cele.map((n) => {
        const popsane = n % krok === 0;
        return (
          <g key={`t${n}`}>
            <line x1={x(n)} x2={x(n)} y1={Y - (n === 0 ? 10 : 7)} y2={Y + (n === 0 ? 10 : 7)} stroke="var(--ink)" stroke-width={n === 0 ? 2.5 : 1.5} />
            {popsane && (
              <text x={x(n)} y={Y + 26} text-anchor="middle" font-size="14" font-weight={n === 0 ? 800 : 600} fill="var(--ink)">
                {textCisla(n)}
              </text>
            )}
          </g>
        );
      })}
      {kresby}
      {body.map((b, i) => (
        <g key={`p${i}`}>
          <circle cx={x(b.v)} cy={Y} r="5.5" fill={b.barva} stroke="var(--bg-elev)" stroke-width="1.5" />
          {b.text && (
            <text x={x(b.v)} y={b.dole ? Y + 26 : Y - 12} text-anchor="middle" font-size="13" font-weight="800" fill={b.barva}>
              {b.text}
            </text>
          )}
        </g>
      ))}
      {zlomky.map((z) => (
        <SvgZlomek key={`z${z.c}/${z.j}`} x={x(z.c / z.j)} y={Y - 16} z={z} barva={barva} velikost={12} />
      ))}
    </svg>
  );
}
