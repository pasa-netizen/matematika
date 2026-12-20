// Diagramy a grafy k tématu 2.40: sloupcový diagram (i víc řad vedle sebe), kruhový (výsečový) diagram,
// spojnicový graf, bodový graf (s pomocnou čarou a přímkou trendu), Vennův diagram dvou a tří množin
// a tabulka dat. Barvy kategorií jsou v pevném pořadí (--g1 … --g6 v global.css, ověřené na barvoslepost);
// identita nikdy nestojí jen na barvě: výseče mají legendu s názvy, sloupce popisky pod osou.
// Hodnoty se schválně neukazují při najetí myší: čtení z grafu je to, co se tu žák učí.

import { useId } from 'preact/hooks';
import TextSMat from './TextSMat';
import { oblastiVenn, type DiagramZadani, type Osa, type UzelStromu, type UzelStromuPst } from '../lib/grafy';

const BARVY = ['var(--g1)', 'var(--g2)', 'var(--g3)', 'var(--g4)', 'var(--g5)', 'var(--g6)'];
const W = 320;

const cislo = (x: number) => {
  const v = Math.round(x * 1000) / 1000;
  const [c, d] = String(Math.abs(v)).split('.');
  const cc = c.length >= 5 ? c.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : c;
  return `${v < 0 ? '−' : ''}${cc}${d ? `,${d}` : ''}`;
};
/** odhad šířky textu ve velikosti písma f */
const sirka = (t: string, f = 11) => t.length * f * 0.56;

const HALO = { 'paint-order': 'stroke', stroke: 'var(--bg-elev)', 'stroke-width': '4px', 'stroke-linejoin': 'round' } as const;

function ticks(osa: Osa): number[] {
  const [od, doo, k] = osa;
  const n = Math.round((doo - od) / k);
  return Array.from({ length: n + 1 }, (_, i) => Math.round((od + i * k) * 1e6) / 1e6);
}

/** Popis diagramu pro čtečku obrazovky. */
export function popisDiagramu(d: DiagramZadani): string {
  if (d.druh === 'sloupcovy' || d.druh === 'spojnicovy') {
    const co = d.druh === 'sloupcovy' ? 'Sloupcový diagram' : 'Spojnicový graf';
    return `${co}${d.popisY ? `, svislá osa: ${d.popisY}` : ''}, dílek ${cislo(d.osa[2])}. ${d.rady.map((r) => `${d.rady.length > 1 ? `${r.nazev}: ` : ''}${d.kategorie.map((k, i) => `${k} ${cislo(r.hodnoty[i])}`).join(', ')}`).join('; ')}.`;
  }
  if (d.druh === 'kruhovy') {
    const j = d.popisky === 'procenta' ? ' %' : d.popisky === 'uhly' ? '°' : '';
    return `Kruhový diagram: ${d.kategorie.map((k, i) => `${k}${d.popisky === 'nazvy' ? '' : ` ${d.skryt?.includes(i) ? 'neznámý údaj' : `${cislo(d.hodnoty[i])}${j}`}`}`).join(', ')}.`;
  }
  if (d.druh === 'teckovy') {
    const znacky = [d.prumer !== undefined ? `průměr ${cislo(d.prumer)}` : '', d.median !== undefined ? `medián ${cislo(d.median)}` : ''].filter(Boolean).join(', ');
    return `Tečkový diagram${d.popis ? ` (${d.popis})` : ''}, každá tečka je jedna hodnota: ${[...d.hodnoty].sort((a, b) => a - b).map(cislo).join('; ')}.${znacky ? ` Vyznačeno: ${znacky}.` : ''}`;
  }
  if (d.druh === 'bodovy') return `Bodový graf, vodorovná osa: ${d.popisX}, svislá osa: ${d.popisY}. Body: ${d.body.map(([x, y]) => `[${cislo(x)}; ${cislo(y)}]`).join(', ')}.`;
  if (d.druh === 'venn') {
    const n = oblastiVenn(d.mnoziny);
    return `Vennův diagram, celek: ${d.univerzum}, množiny ${d.mnoziny.join(', ')}. ${d.oblasti.map((o, i) => `${n[i]}: ${o === null ? 'neznámé číslo' : cislo(o)}`).join(', ')}.`;
  }
  if (d.druh === 'strom') {
    const cesty: string[] = [];
    const projdi = (u: UzelStromu, cesta: string[]) => (u.deti?.length ? u.deti.forEach((x) => projdi(x, [...cesta, x.popis])) : cesty.push(cesta.join(' – ')));
    d.deti.forEach((u) => projdi(u, [u.popis]));
    return `Stromový diagram, ${cesty.length} ${cesty.length >= 2 && cesty.length <= 4 ? 'cesty' : 'cest'}: ${cesty.join('; ')}.`;
  }
  if (d.druh === 'stupnicePst') return `Stupnice pravděpodobnosti od 0 (nemožný jev) přes 1/2 do 1 (jistý jev). ${d.body.map((b) => `${b.popis}: ${zlomekText(b.p)}`).join('; ')}.`;
  if (d.druh === 'stromPst') {
    const cesty: string[] = [];
    const projdi = (u: UzelStromuPst[], pred: string[]) =>
      u.forEach((x) => {
        const c = [...pred, `${x.nazev} (${zlomekText(x.p, d.desetinne)})`];
        if (x.deti) projdi(x.deti, c);
        else cesty.push(`${c.join(', potom ')}${x.soucin ? `, celkem ${zlomekText(x.soucin, d.desetinne)}` : ''}${x.zvyraznit ? ', vyznačeno' : ''}`);
      });
    projdi(d.uzly, []);
    return `Stromový diagram${d.urovne ? ` (${d.urovne.join(', ')})` : ''}. Cesty: ${cesty.join('; ')}.`;
  }
  return `Tabulka: ${d.hlavicka.filter(Boolean).join(', ')}.`;
}

/** Zlomek [c, j] jako text „3/8“, nebo desetinné číslo „0,375“. */
function zlomekText([c, j]: [number, number], desetinne = false): string {
  if (desetinne) {
    for (let k = 0; k <= 4; k++) if (Number.isInteger((c * 10 ** k) / j)) return cislo(c / j);
  }
  return j === 1 ? String(c) : `${c}/${j}`;
}

export default function Diagram({ d }: { d: DiagramZadani }) {
  if (d.druh === 'tabulka') return <Tabulka d={d} />;
  if (d.druh === 'stupnicePst') return <figure class="diagram diagram-stupnice"><StupnicePst d={d} /></figure>;
  if (d.druh === 'stromPst') return <figure class="diagram diagram-strompst"><StromPst d={d} /></figure>;
  if (d.druh === 'strom') return <Strom d={d} />;
  return (
    <figure class={`diagram diagram-${d.druh}`}>
      {d.druh === 'sloupcovy' || d.druh === 'spojnicovy' ? <Kategorie d={d} /> : d.druh === 'kruhovy' ? <Kruh d={d} /> : d.druh === 'bodovy' ? <Body d={d} /> : d.druh === 'teckovy' ? <Tecky d={d} /> : <Venn d={d} />}
    </figure>
  );
}

function Tabulka({ d }: { d: Extract<DiagramZadani, { druh: 'tabulka' }> }) {
  return (
    <figure class={`diagram diagram-tabulka${d.mrizka ? ' diagram-tabulka-mrizka' : ''}${d.souhrnnySloupec ? ' diagram-tabulka-souhrn' : ''}`}>
      <div class="diagram-tabulka-obal">
        <table>
          <thead>
            <tr>
              {d.hlavicka.map((h, i) => (
                <th key={i} scope="col">
                  <TextSMat text={h} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {d.radky.map((r, i) => (
              <tr key={i} class={i === d.zvyraznitRadek ? 'souhrn' : undefined}>
                {r.map((c, j) => {
                  const zv = d.zvyraznitBunky?.some(([a, b]) => a === i && b === j) ? 'bunka-zv' : '';
                  const tl = !zv && d.ztlumitBunky?.some(([a, b]) => a === i && b === j) ? 'bunka-tl' : '';
                  const sum = d.souhrnnySloupec && j === r.length - 1 ? 'souhrn-sloupec' : '';
                  const cls = [zv, tl, sum].filter(Boolean).join(' ') || undefined;
                  return j === 0 ? (
                    <th key={j} scope="row" class={cls}>
                      <TextSMat text={c} />
                    </th>
                  ) : (
                    <td key={j} class={cls}>
                      {zv && <span class="visually-hidden">vyznačeno: </span>}
                      <TextSMat text={c} />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

/** Svislá osa s mřížkou a popisky (společná pro sloupcový, spojnicový a bodový graf). */
function OsaY({ osa, sy, x0, x1, popis }: { osa: Osa; sy: (v: number) => number; x0: number; x1: number; popis?: string }) {
  const t = ticks(osa);
  const krokPopisu = Math.max(1, Math.ceil(t.length / 11));
  return (
    <g>
      {t.map((v, i) => (
        <g key={v}>
          <line x1={x0} x2={x1} y1={sy(v)} y2={sy(v)} stroke="var(--line)" stroke-width={1} />
          {i % krokPopisu === 0 && (
            <text x={x0 - 6} y={sy(v) + 4} text-anchor="end" font-size="11" fill="var(--ink-2)">
              {cislo(v)}
            </text>
          )}
        </g>
      ))}
      {popis && (
        <text x={x0 - 6} y={sy(osa[1]) - 10} text-anchor="start" font-size="11" font-weight="700" fill="var(--ink-2)" transform={`translate(${-x0 + 8} 0)`}>
          {popis}
        </text>
      )}
    </g>
  );
}

function Legenda({ polozky }: { polozky: { nazev: string; barva: string; hodnota?: string; car?: boolean }[] }) {
  return (
    <figcaption class="diagram-legenda">
      {polozky.map((p, i) => (
        <span key={i} class="diagram-polozka">
          <span class={p.car ? 'diagram-car' : 'diagram-vzorek'} style={{ background: p.barva }} aria-hidden="true" />
          {p.nazev}
          {p.hodnota !== undefined && <strong>{p.hodnota}</strong>}
        </span>
      ))}
    </figcaption>
  );
}

function Kategorie({ d }: { d: Extract<DiagramZadani, { druh: 'sloupcovy' | 'spojnicovy' }> }) {
  const k = d.kategorie.length;
  const t = ticks(d.osa);
  const ML = 12 + Math.max(...t.map((v) => sirka(cislo(v))));
  const MR = 10;
  const MT = d.popisY ? 30 : 14;
  const slot = (W - ML - MR) / k;
  const maxPopis = Math.max(...d.kategorie.map((c) => sirka(c)));
  const otocit = maxPopis > slot - 4;
  const MB = (otocit ? 14 + maxPopis * 0.72 : 22) + (d.popisX ? 18 : 0);
  const vyska = 190;
  const H = MT + vyska + MB;
  const [od, doo] = d.osa;
  const sy = (v: number) => MT + vyska - ((v - od) / (doo - od)) * vyska;
  const sx = (i: number) => ML + slot * (i + 0.5);
  const zv = new Set(d.zvyraznit ?? []);
  const nr = d.rady.length;
  const barvaRady = (r: number) => BARVY[r % BARVY.length];
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H.toFixed(1)}`} role="img" aria-label={popisDiagramu(d)}>
        <OsaY osa={d.osa} sy={sy} x0={ML} x1={W - MR} popis={d.popisY} />
        {d.druh === 'sloupcovy'
          ? d.rady.map((r, ri) =>
              r.hodnoty.map((v, i) => {
                const sirkaSl = Math.min(44, (slot * 0.64) / nr);
                const x = sx(i) - (sirkaSl * nr) / 2 + ri * sirkaSl + 1;
                const w = sirkaSl - 2;
                const y = sy(v);
                const y0 = sy(Math.max(od, 0));
                const rr = Math.min(4, w / 2, Math.abs(y0 - y));
                const tlumeny = zv.size > 0 && !zv.has(i);
                return (
                  <g key={`${ri}-${i}`}>
                    <path d={`M ${x} ${y0} V ${y + rr} Q ${x} ${y} ${x + rr} ${y} H ${x + w - rr} Q ${x + w} ${y} ${x + w} ${y + rr} V ${y0} Z`} fill={barvaRady(ri)} opacity={tlumeny ? 0.35 : 1} />
                    {d.hodnotyNad && (
                      <text x={x + w / 2} y={y - 5} text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">
                        {cislo(v)}
                      </text>
                    )}
                  </g>
                );
              }),
            )
          : d.rady.map((r, ri) => {
              const body = r.hodnoty.map((v, i) => [sx(i), sy(v)] as const);
              return (
                <g key={ri}>
                  <polyline points={body.map((b) => b.join(',')).join(' ')} fill="none" stroke={barvaRady(ri)} stroke-width={2} stroke-linejoin="round" />
                  {zv.size === 2 &&
                    (() => {
                      const [a, b] = [...zv].sort((p, q) => p - q);
                      return <line x1={body[a][0]} y1={body[a][1]} x2={body[b][0]} y2={body[b][1]} stroke="var(--g2)" stroke-width={5} stroke-linecap="round" />;
                    })()}
                  {body.map(([x, y], i) => (
                    <g key={i}>
                      <circle cx={x} cy={y} r={4.5} fill={zv.has(i) ? 'var(--g2)' : barvaRady(ri)} stroke="var(--bg-elev)" stroke-width={2} />
                      {d.hodnoty && (
                        <text x={x} y={y - 9} text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ink)" style={HALO}>
                          {cislo(r.hodnoty[i])}
                        </text>
                      )}
                    </g>
                  ))}
                </g>
              );
            })}
        <line x1={ML} x2={W - MR} y1={sy(Math.max(od, 0))} y2={sy(Math.max(od, 0))} stroke="var(--ink)" stroke-width={1.5} />
        <line x1={ML} x2={ML} y1={MT + vyska} y2={MT - 4} stroke="var(--ink)" stroke-width={1.5} />
        {d.druh === 'sloupcovy' && d.cara && (
          <g>
            <line x1={ML} x2={W - MR} y1={sy(d.cara.hodnota)} y2={sy(d.cara.hodnota)} stroke="var(--g2)" stroke-width={2.5} stroke-dasharray="7 4" />
            <text x={W - MR - 2} y={sy(d.cara.hodnota) - 6} text-anchor="end" font-size="11" font-weight="700" fill="var(--ink)" style={HALO}>
              {d.cara.popis}
            </text>
          </g>
        )}
        {d.kategorie.map((c, i) =>
          otocit ? (
            <text key={i} x={sx(i) + 3} y={MT + vyska + 12} text-anchor="end" font-size="11" fill="var(--ink)" transform={`rotate(-40 ${sx(i) + 3} ${MT + vyska + 12})`}>
              {c}
            </text>
          ) : (
            <text key={i} x={sx(i)} y={MT + vyska + 15} text-anchor="middle" font-size="11" fill="var(--ink)">
              {c}
            </text>
          ),
        )}
        {d.popisX && (
          <text x={ML + (W - ML - MR) / 2} y={H - 4} text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink-2)">
            {d.popisX}
          </text>
        )}
      </svg>
      {nr > 1 && <Legenda polozky={d.rady.map((r, i) => ({ nazev: r.nazev, barva: barvaRady(i), car: d.druh === 'spojnicovy' }))} />}
    </>
  );
}

function Kruh({ d }: { d: Extract<DiagramZadani, { druh: 'kruhovy' }> }) {
  const cx = W / 2;
  const r = 96;
  // místo nahoře a dole pro popisky úzkých výsečí, které jsou mimo kruh
  const cy = r + 24;
  const H = cy + r + 24;
  const n = d.hodnoty.reduce((a, b) => a + b, 0);
  const skryt = new Set(d.skryt ?? []);
  const zv = new Set(d.zvyraznit ?? []);
  const pripona = d.popisky === 'procenta' ? ' %' : d.popisky === 'uhly' ? '°' : '';
  const text = (i: number) => (skryt.has(i) ? '?' : d.popisky === 'nazvy' ? '' : `${cislo(d.hodnoty[i])}${pripona}`);
  let a0 = -Math.PI / 2;
  const vysece = d.hodnoty.map((v, i) => {
    const uhel = n > 0 ? (v / n) * 2 * Math.PI : 0;
    const a1 = a0 + uhel;
    const s = { a0, a1, uhel, i };
    a0 = a1;
    return s;
  });
  const bod = (a: number, rr: number) => [cx + rr * Math.cos(a), cy + rr * Math.sin(a)] as const;
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={popisDiagramu(d)}>
        {vysece.map(({ a0: z, a1: k, uhel, i }) => {
          if (uhel <= 0) return null;
          const barva = BARVY[i % BARVY.length];
          const tlumeny = zv.size > 0 && !zv.has(i);
          if (uhel >= 2 * Math.PI - 1e-9) return <circle key={i} cx={cx} cy={cy} r={r} fill={barva} stroke="var(--bg-elev)" stroke-width={2} opacity={tlumeny ? 0.35 : 1} />;
          const [x0, y0] = bod(z, r);
          const [x1, y1] = bod(k, r);
          return <path key={i} d={`M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${uhel > Math.PI ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`} fill={barva} stroke="var(--bg-elev)" stroke-width={2} stroke-linejoin="round" opacity={tlumeny ? 0.35 : 1} />;
        })}
        {vysece.map(({ a0: z, a1: k, uhel, i }) => {
          const t = text(i);
          if (!t || uhel <= 0) return null;
          const uvnitr = uhel >= 0.42;
          const [x, y] = bod((z + k) / 2, uvnitr ? r * 0.64 : r + 12);
          const vlevo = x < cx - 4;
          return (
            <text key={i} x={x} y={y + 4} text-anchor={uvnitr ? 'middle' : vlevo ? 'end' : 'start'} font-size="12.5" font-weight="700" fill="var(--ink)" style={HALO}>
              {t}
            </text>
          );
        })}
      </svg>
      <Legenda polozky={d.kategorie.map((c, i) => ({ nazev: c, barva: BARVY[i % BARVY.length], hodnota: d.popisky === 'nazvy' ? undefined : text(i) }))} />
    </>
  );
}

function Body({ d }: { d: Extract<DiagramZadani, { druh: 'bodovy' }> }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const ty = ticks(d.osaY);
  const tx = ticks(d.osaX);
  const ML = 12 + Math.max(...ty.map((v) => sirka(cislo(v))));
  const MR = 12;
  const MT = 30;
  const MB = 40;
  const vyska = 200;
  const H = MT + vyska + MB;
  const sx = (v: number) => ML + ((v - d.osaX[0]) / (d.osaX[1] - d.osaX[0])) * (W - ML - MR);
  const sy = (v: number) => MT + vyska - ((v - d.osaY[0]) / (d.osaY[1] - d.osaY[0])) * vyska;
  const zv = new Set(d.zvyraznit ?? []);
  const krokPopisuX = Math.max(1, Math.ceil(tx.length / 9));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={popisDiagramu(d)}>
      <defs>
        <clipPath id={`bd${id}`}>
          <rect x={ML} y={MT} width={W - ML - MR} height={vyska} />
        </clipPath>
      </defs>
      <OsaY osa={d.osaY} sy={sy} x0={ML} x1={W - MR} popis={d.popisY} />
      {tx.map((v, i) => (
        <g key={v}>
          <line x1={sx(v)} x2={sx(v)} y1={MT} y2={MT + vyska} stroke="var(--line)" stroke-width={1} />
          {i % krokPopisuX === 0 && (
            <text x={sx(v)} y={MT + vyska + 15} text-anchor="middle" font-size="11" fill="var(--ink-2)">
              {cislo(v)}
            </text>
          )}
        </g>
      ))}
      <line x1={ML} x2={W - MR} y1={MT + vyska} y2={MT + vyska} stroke="var(--ink)" stroke-width={1.5} />
      <line x1={ML} x2={ML} y1={MT + vyska} y2={MT - 4} stroke="var(--ink)" stroke-width={1.5} />
      <text x={ML + (W - ML - MR) / 2} y={H - 6} text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink-2)">
        {d.popisX}
      </text>
      <g clip-path={`url(#bd${id})`}>
        {d.vodorovna !== undefined && <line x1={ML} x2={W - MR} y1={sy(d.vodorovna)} y2={sy(d.vodorovna)} stroke="var(--g2)" stroke-width={2} stroke-dasharray="6 4" />}
        {d.svisla !== undefined && <line x1={sx(d.svisla)} x2={sx(d.svisla)} y1={MT} y2={MT + vyska} stroke="var(--g2)" stroke-width={2} stroke-dasharray="6 4" />}
        {d.trend && <line x1={sx(d.trend[0])} y1={sy(d.trend[1])} x2={sx(d.trend[2])} y2={sy(d.trend[3])} stroke="var(--g2)" stroke-width={2} stroke-dasharray="6 4" />}
      </g>
      {d.body.map(([x, y], i) => (
        <circle key={i} cx={sx(x)} cy={sy(y)} r={zv.has(i) ? 5.5 : 4.5} fill={zv.size > 0 && !zv.has(i) ? 'var(--ink-3)' : 'var(--g1)'} stroke="var(--bg-elev)" stroke-width={2} />
      ))}
    </svg>
  );
}

/** Tečkový diagram: číselná osa, každá hodnota je tečka, stejné hodnoty nad sebou; pod osou značky průměru a mediánu. */
function Tecky({ d }: { d: Extract<DiagramZadani, { druh: 'teckovy' }> }) {
  const [od, doo] = d.osa;
  const t = ticks(d.osa);
  const ML = 16;
  const MR = 16;
  const sx = (v: number) => ML + ((v - od) / (doo - od)) * (W - ML - MR);
  const r = Math.min(6, Math.max(3.5, ((W - ML - MR) / Math.max(1, (doo - od) / d.osa[2])) * 0.3));
  // tečky nad sebou: stejné nebo blízké hodnoty (tečky by se překrývaly) jdou do další vrstvy
  const serazene = d.hodnoty.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const vrstvy: number[][] = [];
  const body = serazene.map(({ v, i }) => {
    const x = sx(v);
    let k = 0;
    while (vrstvy[k]?.some((x2) => Math.abs(x2 - x) < 2 * r + 1)) k++;
    (vrstvy[k] ??= []).push(x);
    return { v, i, k };
  });
  const maxK = Math.max(1, vrstvy.length);
  const krokK = r * 2 + 2;
  const MT = 14;
  const yOsa = MT + maxK * krokK + 6;
  const znacky = [
    d.prumer !== undefined ? { v: d.prumer, text: `průměr ${cislo(d.prumer)}`, barva: 'var(--g2)', tvar: 'troj' as const } : null,
    d.median !== undefined ? { v: d.median, text: `medián ${cislo(d.median)}`, barva: 'var(--g3)', tvar: 'kosoctverec' as const } : null,
  ].filter((z): z is NonNullable<typeof z> => !!z);
  // popisky značek pod sebou, když by se překrývaly
  const radky = znacky.map((z, i) => (i > 0 && Math.abs(sx(z.v) - sx(znacky[0].v)) < sirka(znacky[0].text) / 2 + sirka(z.text) / 2 + 6 ? 1 : 0));
  const H = yOsa + 22 + (znacky.length ? 30 + Math.max(0, ...radky) * 16 : 0) + (d.popis ? 16 : 0);
  const krokPopisu = Math.max(1, Math.ceil(t.length / 11));
  const zv = new Set(d.zvyraznit ?? []);
  const kotva = (x: number, text: string) => (x - sirka(text) / 2 < 2 ? 'start' : x + sirka(text) / 2 > W - 2 ? 'end' : 'middle');
  return (
    <svg viewBox={`0 0 ${W} ${H.toFixed(1)}`} role="img" aria-label={popisDiagramu(d)}>
      <line x1={ML - 6} x2={W - MR + 6} y1={yOsa} y2={yOsa} stroke="var(--ink)" stroke-width={1.5} />
      {t.map((v, i) => (
        <g key={v}>
          <line x1={sx(v)} x2={sx(v)} y1={yOsa - 4} y2={yOsa + 4} stroke="var(--ink)" stroke-width={1} />
          {i % krokPopisu === 0 && (
            <text x={sx(v)} y={yOsa + 17} text-anchor="middle" font-size="11" fill="var(--ink-2)">
              {cislo(v)}
            </text>
          )}
        </g>
      ))}
      {body.map(({ v, i, k }) => (
        <circle key={i} cx={sx(v)} cy={yOsa - r - 3 - k * krokK} r={r} fill={zv.size && !zv.has(i) ? 'var(--ink-3)' : zv.has(i) ? 'var(--g4)' : 'var(--g1)'} stroke="var(--bg-elev)" stroke-width={1.5} />
      ))}
      {znacky.map((z, i) => {
        const x = sx(z.v);
        const y = yOsa + 28 + radky[i] * 16;
        return (
          <g key={i}>
            <line x1={x} x2={x} y1={MT - 4} y2={yOsa} stroke={z.barva} stroke-width={2} stroke-dasharray="4 3" />
            {z.tvar === 'troj' ? <path d={`M ${x} ${yOsa + 1} l 6 10 h -12 Z`} fill={z.barva} /> : <path d={`M ${x} ${yOsa + 1} l 5 5.5 l -5 5.5 l -5 -5.5 Z`} fill={z.barva} />}
            <text x={x} y={y + 8} text-anchor={kotva(x, z.text)} font-size="11.5" font-weight="700" fill="var(--ink)" style={HALO}>
              {z.text}
            </text>
          </g>
        );
      })}
      {d.popis && (
        <text x={W / 2} y={H - 4} text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink-2)">
          {d.popis}
        </text>
      )}
    </svg>
  );
}

function Venn({ d }: { d: Extract<DiagramZadani, { druh: 'venn' }> }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const tri = d.mnoziny.length === 3;
  const kruhy = tri
    ? [
        { cx: 130, cy: 95, r: 58 },
        { cx: 190, cy: 95, r: 58 },
        { cx: 160, cy: 147, r: 58 },
      ]
    : [
        { cx: 125, cy: 100, r: 68 },
        { cx: 195, cy: 100, r: 68 },
      ];
  const H = tri ? 240 : 200;
  const rect = { x: 8, y: 8, w: W - 16, h: H - 16 };
  // poloha čísel v oblastech a názvů množin
  const mista: [number, number][] = tri
    ? [[98, 82], [222, 82], [160, 184], [160, 74], [131, 138], [189, 138], [160, 114], [rect.x + rect.w - 12, rect.y + rect.h - 10]]
    : [[92, 104], [228, 104], [160, 104], [rect.x + rect.w - 12, rect.y + rect.h - 10]];
  const nazvy: [number, number, string][] = tri
    ? [[86, 30, 'end'], [234, 30, 'start'], [160, 224, 'middle']]
    : [[92, 24, 'middle'], [228, 24, 'middle']];
  /** oblast i: ve kterých množinách je (true) a ve kterých ne */
  const clen = (i: number): boolean[] => {
    if (!tri) return [[true, false], [false, true], [true, true], [false, false]][i];
    return [[true, false, false], [false, true, false], [false, false, true], [true, true, false], [true, false, true], [false, true, true], [true, true, true], [false, false, false]][i];
  };
  const zv = d.zvyraznit ?? [];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={popisDiagramu(d)}>
      <defs>
        {kruhy.map((k, i) => (
          <clipPath key={i} id={`vk${id}${i}`}>
            <circle cx={k.cx} cy={k.cy} r={k.r} />
          </clipPath>
        ))}
        {zv.map((o) => {
          const c = clen(o);
          const uvnitr = c.map((x, i) => (x ? i : -1)).filter((i) => i >= 0);
          const venku = c.map((x, i) => (!x ? i : -1)).filter((i) => i >= 0);
          let zaklad = uvnitr.length ? <circle cx={kruhy[uvnitr[0]].cx} cy={kruhy[uvnitr[0]].cy} r={kruhy[uvnitr[0]].r} fill="white" /> : <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} fill="white" />;
          for (const i of uvnitr.slice(1)) zaklad = <g clip-path={`url(#vk${id}${i})`}>{zaklad}</g>;
          return (
            <mask key={o} id={`vm${id}${o}`}>
              <rect x={0} y={0} width={W} height={H} fill="black" />
              {zaklad}
              {venku.map((i) => (
                <circle key={i} cx={kruhy[i].cx} cy={kruhy[i].cy} r={kruhy[i].r} fill="black" />
              ))}
            </mask>
          );
        })}
      </defs>
      <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} rx={8} fill="none" stroke="var(--line-strong)" stroke-width={1.5} />
      {kruhy.map((k, i) => (
        <circle key={i} cx={k.cx} cy={k.cy} r={k.r} fill={BARVY[i]} fill-opacity={0.13} />
      ))}
      {zv.map((o) => (
        <rect key={o} x={0} y={0} width={W} height={H} fill="var(--g4)" fill-opacity={0.55} mask={`url(#vm${id}${o})`} />
      ))}
      {kruhy.map((k, i) => (
        <circle key={i} cx={k.cx} cy={k.cy} r={k.r} fill="none" stroke={BARVY[i]} stroke-width={2.5} />
      ))}
      <text x={rect.x + 8} y={rect.y + rect.h - 10} font-size="11" font-weight="700" fill="var(--ink-3)">
        {d.univerzum}
      </text>
      {nazvy.map(([x, y, a], i) => (
        <text key={i} x={x} y={y} text-anchor={a} font-size="13" font-weight="700" fill="var(--ink)">
          {d.mnoziny[i]}
        </text>
      ))}
      {d.oblasti.map((o, i) => {
        const [x, y] = mista[i];
        const mimo = i === d.oblasti.length - 1;
        return (
          <text key={i} x={x} y={y + 5} text-anchor={mimo ? 'end' : 'middle'} font-size="15" font-weight="700" fill={o === null ? 'var(--accent)' : 'var(--ink)'} style={HALO}>
            {o === null ? '?' : cislo(o)}
          </text>
        );
      })}
    </svg>
  );
}

/** Stupnice pravděpodobnosti od 0 do 1 se slovy a vyznačenými jevy (téma 2.44). */
function StupnicePst({ d }: { d: Extract<DiagramZadani, { druh: 'stupnicePst' }> }) {
  const x0 = 22;
  const x1 = W - 22;
  const sx = (p: number) => x0 + p * (x1 - x0);
  // popisky bodů nad osou do řádků, aby se nepřekrývaly
  const radky: [number, number][][] = [];
  const body = [...d.body]
    .map((b) => ({ ...b, v: b.p[0] / b.p[1], text: `${b.popis} (${zlomekText(b.p)})` }))
    .sort((a, b) => a.v - b.v)
    .map((b) => {
      const w = sirka(b.text, 12.5) + 8;
      const x = Math.min(Math.max(sx(b.v), x0 - 14 + w / 2), x1 + 14 - w / 2);
      let r = 0;
      while ((radky[r] ?? []).some(([a, c]) => x - w / 2 < c && x + w / 2 > a)) r++;
      (radky[r] ??= []).push([x - w / 2, x + w / 2]);
      return { ...b, x, r };
    });
  const nR = Math.max(1, radky.length);
  const y = 20 + nR * 20;
  const H = y + 56;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={popisDiagramu(d)}>
      <rect x={x0} y={y - 4} width={(x1 - x0) / 2} height={8} rx={4} fill="var(--g1)" opacity={0.25} />
      <rect x={sx(0.5)} y={y - 4} width={(x1 - x0) / 2} height={8} rx={4} fill="var(--g3)" opacity={0.3} />
      <line x1={x0} y1={y} x2={x1} y2={y} stroke="var(--ink-2)" stroke-width={1.5} />
      {[0, 0.25, 0.5, 0.75, 1].map((p) => (
        <line key={p} x1={sx(p)} y1={y - (p === 0.25 || p === 0.75 ? 4 : 8)} x2={sx(p)} y2={y + (p === 0.25 || p === 0.75 ? 4 : 8)} stroke="var(--ink-2)" stroke-width={1.5} />
      ))}
      <text x={sx(0)} y={y + 22} text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--ink)">0</text>
      <text x={sx(0.5)} y={y + 22} text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--ink)">1/2</text>
      <text x={sx(1)} y={y + 22} text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--ink)">1</text>
      <text x={x0 - 14} y={y + 40} font-size="12" fill="var(--ink-2)">nemožný</text>
      <text x={sx(0.25)} y={y + 22} text-anchor="middle" font-size="12" fill="var(--ink-2)">málo pravděp.</text>
      <text x={sx(0.5)} y={y + 40} text-anchor="middle" font-size="12" fill="var(--ink-2)">půl na půl</text>
      <text x={sx(0.75)} y={y + 22} text-anchor="middle" font-size="12" fill="var(--ink-2)">pravděpodobný</text>
      <text x={x1 + 14} y={y + 40} text-anchor="end" font-size="12" fill="var(--ink-2)">jistý</text>
      {body.map((b, i) => {
        const ty = y - 17 - b.r * 20;
        return (
          <g key={i}>
            <line x1={sx(b.v)} y1={y - 6} x2={sx(b.v)} y2={ty + 4} stroke="var(--accent)" stroke-width={1.2} />
            <circle cx={sx(b.v)} cy={y} r={5.5} fill="var(--accent)" stroke="var(--bg-elev)" stroke-width={1.5} />
            <text x={b.x} y={ty} text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--accent)" style={HALO}>
              {b.text}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Stromový diagram (téma 2.44): uzly po sloupcích, na větvích pravděpodobnosti, u listů pravděpodobnost cesty. */
function StromPst({ d }: { d: Extract<DiagramZadani, { druh: 'stromPst' }> }) {
  interface Bod {
    u: UzelStromuPst;
    x: number;
    y: number;
    w: number;
    zv: boolean;
    rodic: number;
  }
  const hloubka = (u: UzelStromuPst[]): number => 1 + Math.max(0, ...u.map((x) => (x.deti ? hloubka(x.deti) : 0)));
  const D = hloubka(d.uzly);
  const listu = (u: UzelStromuPst[]): number => u.reduce((s, x) => s + (x.deti ? listu(x.deti) : 1), 0);
  const L = listu(d.uzly);
  const sp = L > 6 ? 30 : 36;
  const top = d.urovne ? 24 : 8;
  const H = top + L * sp + 2;
  // dvoustupňový strom se vejde na užší plátno, a tak se na telefonu vykreslí větší
  const WS = D <= 2 ? 284 : W;
  const prava = 80;
  const x0 = 10;
  const dx = (WS - prava - x0) / D;
  const body: Bod[] = [];
  let dalsiList = 0;
  const vyznacen = (u: UzelStromuPst): boolean => (u.deti ? u.deti.some(vyznacen) : !!u.zvyraznit);
  const umisti = (u: UzelStromuPst, k: number, rodic: number): number => {
    const i = body.length;
    body.push({ u, x: x0 + (k + 1) * dx, y: 0, w: sirka(u.nazev, 13.5) + 6, zv: vyznacen(u), rodic });
    if (u.deti) {
      const ys = u.deti.map((c) => body[umisti(c, k + 1, i)].y);
      body[i].y = (Math.min(...ys) + Math.max(...ys)) / 2;
    } else {
      body[i].y = top + sp * (dalsiList++ + 0.5);
    }
    return i;
  };
  d.uzly.forEach((u) => umisti(u, 0, -1));
  const koren = { x: x0, y: (Math.min(...body.filter((b) => b.rodic === -1).map((b) => b.y)) + Math.max(...body.filter((b) => b.rodic === -1).map((b) => b.y))) / 2 };
  return (
    <svg viewBox={`0 0 ${WS} ${H}`} role="img" aria-label={popisDiagramu(d)}>
      {d.urovne?.map((t, k) => (
        <text key={k} x={x0 + (k + 1) * dx - dx / 2} y={14} text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink-3)">
          {t}
        </text>
      ))}
      {body.map((b, i) => {
        const r = b.rodic >= 0 ? body[b.rodic] : null;
        const ax = r ? r.x + r.w / 2 : koren.x;
        const ay = r ? r.y : koren.y;
        const bx = b.x - b.w / 2;
        return <line key={`l${i}`} x1={ax} y1={ay} x2={bx} y2={b.y} stroke={b.zv ? 'var(--accent)' : 'var(--line-strong)'} stroke-width={b.zv ? 2.6 : 1.5} />;
      })}
      <circle cx={koren.x} cy={koren.y} r={3.5} fill="var(--ink-2)" />
      {body.map((b, i) => {
        const r = b.rodic >= 0 ? body[b.rodic] : null;
        const ax = r ? r.x + r.w / 2 : koren.x;
        const ay = r ? r.y : koren.y;
        const bx = b.x - b.w / 2;
        // popisek u konce větve (blíž k dítěti), aby se popisky sousedních větví nepřekrývaly
        const t = 0.6;
        return (
          <text key={`p${i}`} x={ax + (bx - ax) * t} y={ay + (b.y - ay) * t + 4} text-anchor="middle" font-size="12.5" font-weight="600" fill={b.zv ? 'var(--accent)' : 'var(--ink-2)'} style={HALO}>
            {zlomekText(b.u.p, d.desetinne)}
          </text>
        );
      })}
      {body.map((b, i) => (
        <g key={`u${i}`}>
          <text x={b.x} y={b.y + 5} text-anchor="middle" font-size="13.5" font-weight="700" fill={b.zv ? 'var(--accent)' : 'var(--ink)'}>
            {b.u.nazev}
          </text>
          {b.u.soucin && (
            <text x={b.x + b.w / 2 + 3} y={b.y + 4.5} font-size="12" font-weight={b.u.zvyraznit ? 700 : 400} fill={b.u.zvyraznit ? 'var(--accent)' : 'var(--ink-2)'}>
              {`${b.u.konec && b.u.konec.length <= 4 ? `${b.u.konec}: ` : ''}${zlomekText(b.u.soucin, d.desetinne)}`}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

/**
 * Stromový diagram zleva doprava (téma 2.43): z kořene vedou větve prvního kroku, z konce každé větve
 * větve dalšího kroku. Listy jsou pod sebou, rodič je uprostřed svých dětí; vpravo je výsledek celé cesty.
 * Šířka sloupců se řídí nejdelším popiskem, SVG se na úzkém displeji zmenší (bez vodorovného posouvání).
 */
function Strom({ d }: { d: Extract<DiagramZadani, { druh: 'strom' }> }) {
  const RADEK = 26;
  const F = 13;
  // hloubka a popisky po úrovních
  const urovne: UzelStromu[][] = [];
  const projdi = (u: UzelStromu, h: number) => {
    (urovne[h] ??= []).push(u);
    u.deti?.forEach((x) => projdi(x, h + 1));
  };
  d.deti.forEach((u) => projdi(u, 0));
  const sirkaPopisu = urovne.map((u, i) => Math.max(sirka(d.urovne?.[i] ?? '', 11) - 30, ...u.map((x) => sirka(x.popis, F))));
  const CARA = 30;
  const X0 = 12;
  // x levého okraje popisku na úrovni i
  const xUr: number[] = [];
  let x = X0 + CARA;
  sirkaPopisu.forEach((w, i) => {
    xUr[i] = x;
    x += w + 8 + CARA;
  });
  const xVysl = x - CARA + 14;
  const listy: { u: UzelStromu; y: number }[] = [];
  const nahore = d.urovne ? 26 : 10;
  // y uzlů: listy pod sebou, rodič uprostřed
  const poloha = new Map<UzelStromu, number>();
  const umisti = (u: UzelStromu): number => {
    let y: number;
    if (u.deti?.length) {
      const ys = u.deti.map(umisti);
      y = (ys[0] + ys[ys.length - 1]) / 2;
    } else {
      y = nahore + listy.length * RADEK + RADEK / 2;
      listy.push({ u, y });
    }
    poloha.set(u, y);
    return y;
  };
  d.deti.forEach(umisti);
  // u slov (rohlík–čaj) se výsledek nevypisuje: cestu přečteš z větví a strom zůstane čitelný i na telefonu
  const ukazVysl = listy.every((l) => l.u.vysledek !== undefined && !l.u.vysledek.includes('–'));
  const sirkaVysl = ukazVysl ? Math.max(0, ...listy.map((l) => sirka(l.u.vysledek ?? '', F))) : 0;
  const W = Math.max(200, ukazVysl ? xVysl + Math.max(sirkaVysl, d.urovne ? sirka('výsledek', 11) : 0) + 8 : xVysl - 8);
  const H = nahore + listy.length * RADEK + 6;
  const y0 = (poloha.get(d.deti[0])! + poloha.get(d.deti[d.deti.length - 1])!) / 2;
  const hrany: preact.JSX.Element[] = [];
  const popisky: preact.JSX.Element[] = [];
  const kresli = (u: UzelStromu, h: number, odX: number, odY: number) => {
    const y = poloha.get(u)!;
    const zv = !u.deti?.length && u.zvyraznit;
    hrany.push(<line key={`h${hrany.length}`} x1={odX} y1={odY} x2={xUr[h] - 3} y2={y} stroke="var(--ink-3)" stroke-width={1.3} />);
    popisky.push(
      <text key={`p${popisky.length}`} x={xUr[h]} y={y + 4.5} font-size={F} fill="var(--ink)" font-weight={zv ? 700 : 500} {...HALO}>
        {u.popis}
      </text>,
    );
    const konec = xUr[h] + sirka(u.popis, F) + 3;
    if (u.deti?.length) u.deti.forEach((c) => kresli(c, h + 1, konec, y));
    else if (ukazVysl && u.vysledek !== undefined) {
      hrany.push(<line key={`h${hrany.length}`} x1={konec + 2} y1={y} x2={xVysl - 4} y2={y} stroke="var(--line-strong)" stroke-width={1} stroke-dasharray="2 3" />);
      popisky.push(
        <text key={`p${popisky.length}`} x={xVysl} y={y + 4.5} font-size={F} font-weight={700} fill={zv ? 'var(--accent)' : 'var(--ink)'}>
          {u.vysledek}
        </text>,
      );
      if (zv) popisky.unshift(<rect key={`z${popisky.length}`} x={xVysl - 4} y={y - 10} width={sirka(u.vysledek, F) + 8} height={20} rx={5} fill="var(--accent-soft)" />);
    }
  };
  d.deti.forEach((u) => kresli(u, 0, X0 + 4, y0));
  return (
    <figure class="diagram diagram-strom" style={{ maxWidth: `${Math.round(W * 1.05)}px` }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={popisDiagramu(d)}>
        {d.urovne?.map((t, i) => (
          <text key={`u${i}`} x={xUr[i]} y={14} font-size={11} font-weight={700} fill="var(--ink-2)">
            {t}
          </text>
        ))}
        {d.urovne && ukazVysl && (
          <text x={xVysl} y={14} font-size={11} font-weight={700} fill="var(--ink-2)">
            výsledek
          </text>
        )}
        {hrany}
        <circle cx={X0} cy={y0} r={4} fill="var(--ink-2)" />
        {popisky}
      </svg>
    </figure>
  );
}
