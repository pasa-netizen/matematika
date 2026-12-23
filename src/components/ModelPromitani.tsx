import { useMemo, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { bodyS, KresbaTelesa, obalTelesa, platno, PohledyStavby, SkutecnyRez, Stavba, Svg } from './ObrazekPromitani';
import ObrazekTeleso from './ObrazekTeleso';
import Stepper from './Stepper';
import Tex from './Tex';
import TextSMat from './TextSMat';
import { kamera, rez, rovinaBodem, rozloz, skal, stredTelesa, stromSite, teleso, teziste, plus3, krat3, type Rovina, type Strom, type TelesoZ, type V3 } from '../lib/mnohosten';
import { pocetKrychli, pohledStavby, stejne, type Plan, type Smer } from '../lib/pohledy';
import { nahodnaStavba } from '../lib/generator-promitani';
import { rng } from '../lib/generator-zlomky';
import { NAZEV_TELESA, UKAZKY, vrpPostup, type JmenoTelesa, type ZadaniVrp } from '../lib/promitani';
import { polyomina, slozSit, type Stena } from '../lib/telesa';
import type { Bod } from '../lib/obsahy';

/**
 * Interaktivní modely k tématu 2.36 (RVP ZV9-008): stavba z krychlí a její pohledy, skládání sítě,
 * řez tělesa rovinou a rýsování ve volném rovnoběžném promítání po krocích.
 */
type Rezim = 'stavba' | 'sit' | 'rez' | 'vrp';

const NADPIS: Record<Rezim, string> = { stavba: 'Stavba a její pohledy', sit: 'Skládání sítě', rez: 'Řez tělesa rovinou', vrp: 'Rýsování krok za krokem' };

// ---------------------------------------------------------------------------
// Otáčení: tažením, šipkami na klávesnici, nebo tlačítky

interface Uhel {
  az: number;
  el: number;
}
const omez = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
function Otocna({ u, onZmena, minEl = 0, popis, children }: { u: Uhel; onZmena: (u: Uhel) => void; minEl?: number; popis: string; children: ComponentChildren }) {
  const [tah, setTah] = useState<{ x: number; y: number; u: Uhel } | null>(null);
  const nastav = (az: number, el: number) => onZmena({ az: ((az + 540) % 360) - 180, el: omez(el, minEl, 90) });
  return (
    <div
      class="mpr-scena"
      tabIndex={0}
      role="group"
      aria-label={`${popis} Otáčej tažením nebo šipkami.`}
      onPointerDown={(e) => {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        setTah({ x: e.clientX, y: e.clientY, u });
      }}
      onPointerMove={(e) => tah && nastav(tah.u.az - (e.clientX - tah.x) * 0.6, tah.u.el + (e.clientY - tah.y) * 0.5)}
      onPointerUp={() => setTah(null)}
      onPointerCancel={() => setTah(null)}
      onKeyDown={(e) => {
        const k: Record<string, [number, number]> = { ArrowLeft: [10, 0], ArrowRight: [-10, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] };
        if (!k[e.key]) return;
        e.preventDefault();
        nastav(u.az + k[e.key][0], u.el + k[e.key][1]);
      }}
    >
      {children}
    </div>
  );
}
const POHLEDY_T: [string, Uhel][] = [
  ['šikmo', { az: 28, el: 28 }],
  ['zepředu', { az: 0, el: 0 }],
  ['shora', { az: 0, el: 90 }],
  ['zprava', { az: 90, el: 0 }],
];
function Odkud({ u, onZmena }: { u: Uhel; onZmena: (u: Uhel) => void }) {
  return (
    <div class="seg mpr-odkud" role="group" aria-label="Odkud se díváš">
      {POHLEDY_T.map(([t, p]) => (
        <button key={t} type="button" aria-pressed={u.az === p.az && u.el === p.el} onClick={() => onZmena(p)}>
          {t}
        </button>
      ))}
    </div>
  );
}
function Posuvnik({ id, popis, hodnota, min, max, krok, onZmena }: { id: string; popis: ComponentChildren; hodnota: number; min: number; max: number; krok: number; onZmena: (x: number) => void }) {
  return (
    <div>
      <label for={id}>{popis}</label>
      <input id={id} type="range" min={min} max={max} step={krok} value={hodnota} onInput={(e) => onZmena(Number((e.target as HTMLInputElement).value))} />
    </div>
  );
}

// ---------------------------------------------------------------------------

const SMERY: Smer[] = ['narys', 'pudorys', 'bokorys'];
const vsechny = (p: Plan) => Object.fromEntries(SMERY.map((s) => [s, pohledStavby(p, s)]));

function ModelStavby() {
  const [plan, setPlan] = useState<Plan>([[2, 1, 0], [1, 0, 0], [1, 1, 0]]);
  const [u, setU] = useState<Uhel>(POHLEDY_T[0][1]);
  const [ukaz, setUkaz] = useState(true);
  const [uloha, setUloha] = useState(0);
  const cil = useMemo(() => (uloha ? nahodnaStavba(rng(uloha * 977 + 13), { rad: 2 + (uloha % 2), sloupcu: 3 - (uloha % 3 === 0 ? 1 : 0) }) : null), [uloha]);
  const n = pocetKrychli(plan);
  const sedi = cil && n > 0 ? SMERY.map((s) => stejne(pohledStavby(plan, s), pohledStavby(cil, s))) : null;
  const hotovo = sedi?.every(Boolean);
  const zmen = (i: number, j: number) => setPlan(plan.map((r, a) => r.map((v, b) => (a === i && b === j ? (v + 1) % 4 : v))));
  return (
    <>
      <div class="seg" role="group" aria-label="Co budeš dělat">
        <button type="button" aria-pressed={!cil} onClick={() => setUloha(0)}>
          Stavím a dívám se
        </button>
        <button
          type="button"
          aria-pressed={!!cil}
          onClick={() => {
            setUloha(uloha + 1);
            setPlan(plan.map((r) => r.map(() => 0)));
          }}
        >
          {cil ? 'Další úkol' : 'Stavím podle pohledů'}
        </button>
      </div>
      <div class="mpr-dva">
        <div>
          <p class="mpr-popis">Klikni na políčko plánu a přidej krychli. Po třetí krychli se políčko vyprázdní.</p>
          <div class="mpr-plan" role="group" aria-label="Plán stavby, dolní řada je vpředu">
            {plan.flatMap((r, i) =>
              r.map((v, j) => (
                <button key={`${i}-${j}`} type="button" class={v ? 'ot-horni plny' : ''} aria-label={`řada ${i + 1} odzadu, sloupec ${j + 1} zleva, krychlí ${v}`} onClick={() => zmen(i, j)}>
                  {v || ''}
                </button>
              )),
            )}
          </div>
          <p class="mpr-popis mpr-stred">↑ zepředu</p>
        </div>
        <div>
          <Otocna u={u} onZmena={setU} popis="Stavba z krychlí.">
            <Stavba plan={plan} pohled={kamera(u.az, u.el)} ramec={3.4} maxW={270} maxH={230} />
          </Otocna>
          <Odkud u={u} onZmena={setU} />
        </div>
      </div>
      <p class="mpr-verdikt" aria-live="polite">
        {hotovo ? 'Výborně, všechny tři pohledy sedí.' : `Počet krychlí: ${n}`}
        {sedi && !hotovo && `. Sedí: ${SMERY.filter((_, i) => sedi[i]).map((s) => ({ narys: 'nárys', pudorys: 'půdorys', bokorys: 'bokorys', bokorysZleva: '' })[s]).join(', ') || 'zatím nic'}.`}
      </p>
      {cil ? (
        <>
          <p class="mpr-popis">Postav stavbu, která má tyhle pohledy (bokorys je pohled zprava):</p>
          <div class="obrazek-teleso mpr-pohledy">
            <PohledyStavby o={vsechny(cil)} k={22} />
          </div>
        </>
      ) : (
        <>
          <button type="button" class="btn btn-ghost" onClick={() => setUkaz(!ukaz)} aria-expanded={ukaz}>
            {ukaz ? 'Skrýt pohledy (nakreslím je sám/sama)' : 'Ukázat pohledy'}
          </button>
          {ukaz && n > 0 && (
            <div class="obrazek-teleso mpr-pohledy">
              <PohledyStavby o={vsechny(plan)} k={22} />
            </div>
          )}
        </>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------

const TELESA_SITE: JmenoTelesa[] = ['krychle', 'kvadr', 'hranol3', 'hranol6', 'jehlan', 'valec', 'kuzel'];
const SITE = polyomina(6).filter((x) => slozSit(x).jeSit);
/** Pořadí stěn kvádru v mnohosten.ts: dno, přední, pravá, zadní, levá, víko. */
const PORADI: Stena[] = ['dno', 'přední', 'pravá', 'zadní', 'levá', 'víko'];
function stromKrychle(b: Bod[]): Strom {
  const s = slozSit(b);
  const o: Strom = PORADI.map(() => -1);
  for (const { i, od } of s.poradi) if (od >= 0) o[PORADI.indexOf(s.steny[i])] = PORADI.indexOf(s.steny[od]);
  return o;
}

function ModelSite() {
  const [x, setX] = useState<JmenoTelesa>('krychle');
  const [sit, setSit] = useState(1);
  const [t, setT] = useState(100);
  const [u, setU] = useState<Uhel>({ az: 18, el: 48 });
  const T = useMemo(() => teleso(UKAZKY[x]), [x]);
  const strom = useMemo(() => (x === 'krychle' ? stromKrychle(SITE[sit - 1]) : stromSite(T)), [x, sit, T]);
  const p = kamera(u.az, u.el);
  // měřítko drží všechny fáze skládání, aby obrázek při posouvání neskákal
  const obal = useMemo(() => [0, 0.3, 0.6, 0.8, 1].flatMap((q) => rozloz(T, strom, q).flat()), [T, strom]);
  const m = platno(obal.map(p.P), 330, 260);
  const steny = rozloz(T, strom, t / 100).map((b, i) => ({ b, i, h: skal(teziste(b), p.k) }));
  steny.sort((a, b) => a.h - b.h);
  const n = T.steny.length;
  const cls = (i: number) => (T.casti[i] === 'podstava' ? 'ot-horni' : T.hladke ? 'ot-predni' : i % 2 ? 'ot-predni' : 'ot-bocni');
  const spojene = (i: number, a: number, b: number) => T.casti[i] === 'plast' && T.steny.some((s, j) => j !== i && T.casti[j] === 'plast' && (strom[j] === i || strom[i] === j) && s.includes(a) && s.includes(b));
  return (
    <>
      <div class="mpr-volby">
        <div>
          <label for="mpr-teleso">Těleso</label>
          <select id="mpr-teleso" class="input" value={x} onChange={(e) => setX((e.target as HTMLSelectElement).value as JmenoTelesa)}>
            {TELESA_SITE.map((k) => (
              <option key={k} value={k}>
                {NAZEV_TELESA[k]}
              </option>
            ))}
          </select>
        </div>
        {x === 'krychle' && (
          <div>
            <span class="mpr-stitek">Síť krychle (je jich 11)</span>
            <Stepper hodnota={sit} min={1} max={SITE.length} onZmena={setSit} popis="Číslo sítě" format={(v) => `${v}. síť`} />
          </div>
        )}
      </div>
      <Otocna u={u} onZmena={setU} popis={`${NAZEV_TELESA[x]}, ${t === 0 ? 'složené těleso' : t === 100 ? 'rozložená síť' : 'zpola složená síť'}.`}>
        <Svg w={m.w} h={m.h} popis={`${NAZEV_TELESA[x]}: ${t === 0 ? 'složené těleso' : t === 100 ? 'rozložená síť' : 'síť při skládání'}.`}>
          {steny.map(({ b, i }) => (
            <g key={i}>
              <polygon points={bodyS(b.map((q) => m.M(p.P(q))))} class={`${cls(i)} mpr-stena ${T.hladke && T.casti[i] === 'plast' ? 'opr-spoj' : 'ot-hrana-l'}`} />
              {T.hladke &&
                T.casti[i] === 'plast' &&
                b.map((q, k) => {
                  const [a, c] = [T.steny[i][k], T.steny[i][(k + 1) % b.length]];
                  if (spojene(i, a, c)) return null;
                  const [A, C] = [m.M(p.P(q)), m.M(p.P(b[(k + 1) % b.length]))];
                  return <line key={k} x1={A[0].toFixed(1)} y1={A[1].toFixed(1)} x2={C[0].toFixed(1)} y2={C[1].toFixed(1)} class="ot-hrana-l" />;
                })}
            </g>
          ))}
        </Svg>
      </Otocna>
      <div class="mpr-posuvniky">
        <Posuvnik id="mpr-t" popis={<>Skládání: <strong>{t === 100 ? 'plochá síť' : t === 0 ? 'složené těleso' : `složeno z ${100 - t} %`}</strong></>} hodnota={100 - t} min={0} max={100} krok={2} onZmena={(v) => setT(100 - v)} />
      </div>
      <p class="mpr-popis">
        Počet stěn: <strong>{T.hladke ? (x === 'valec' ? 'dva kruhy a plášť' : 'kruh a plášť') : n}</strong>. {x === 'valec' ? 'Plášť je po rozvinutí obdélník.' : x === 'kuzel' ? 'Plášť je po rozvinutí kruhová výseč.' : 'Každá stěna je v síti právě jednou.'}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------

const TELESA_REZU: JmenoTelesa[] = ['krychle', 'jehlan', 'valec', 'kuzel', 'koule'];
const CILE: Partial<Record<JmenoTelesa, string[]>> = {
  krychle: ['trojúhelník', 'čtverec', 'obdélník', 'lichoběžník', 'pětiúhelník', 'šestiúhelník'],
  jehlan: ['trojúhelník', 'čtverec', 'lichoběžník', 'pětiúhelník'],
  valec: ['kruh', 'elipsa', 'obdélník'],
  kuzel: ['kruh', 'elipsa', 'trojúhelník'],
  koule: ['kruh'],
};
const KRIVKY: Record<string, string> = {
  'část elipsy': 'Rovina protla i podstavu, řez je proto elipsa s rovným okrajem.',
  hyperbola: 'Okraj řezu je část křivky, které se říká hyperbola. Podrobně ji poznáš až na střední škole.',
  parabola: 'Okraj řezu je část paraboly, křivky, kterou znáš z grafu kvadratické funkce.',
};

function ModelRezu() {
  const [x, setX] = useState<JmenoTelesa>('krychle');
  const [h, setH] = useState({ posun: 0, sklon: 0, otoceni: 0 });
  const [u, setU] = useState<Uhel>({ az: 24, el: 22 });
  const [nalezene, setNalezene] = useState<string[]>([]);
  const z: TelesoZ = UKAZKY[x];
  const T = useMemo(() => teleso(z), [z]);
  const rovina = (q: typeof h, T0: TelesoZ): Rovina => {
    const [s, o] = [(q.sklon * Math.PI) / 180, (q.otoceni * Math.PI) / 180];
    const n: V3 = [-Math.sin(s) * Math.sin(o), -Math.sin(s) * Math.cos(o), Math.cos(s)];
    const S = stredTelesa(T0);
    return rovinaBodem(n, plus3(S, krat3(n, (q.posun / 100) * 2)));
  };
  const cil = (q: typeof h, t: JmenoTelesa) => {
    const r = rez(teleso(UKAZKY[t]), rovina(q, UKAZKY[t]));
    return r ? CILE[t]!.find((c) => r.nazev === c || r.nazev.endsWith(` ${c}`)) : undefined;
  };
  const zmen = (q: typeof h, t = x) => {
    setH(q);
    const c = cil(q, t);
    if (c && !nalezene.includes(`${t}:${c}`)) setNalezene([...nalezene, `${t}:${c}`]);
  };
  const R = rovina(h, z);
  const v = rez(T, R);
  const p = kamera(u.az, u.el);
  const rr = Math.max(...obalTelesa(z, kamera(0, 0)).concat(obalTelesa(z, kamera(45, 0))).map((b) => Math.hypot(...b)));
  const m = platno([[-rr, -rr], [rr, rr]], 250, 230);
  const cile = CILE[x]!;
  const ma = (c: string) => nalezene.includes(`${x}:${c}`) || cil(h, x) === c;
  const pocetStran = v && !T.hladke ? v.body.length : 0;
  return (
    <>
      <div class="mpr-volby">
        <div>
          <label for="mpr-rez-teleso">Těleso</label>
          <select
            id="mpr-rez-teleso"
            class="input"
            value={x}
            onChange={(e) => {
              const t = (e.target as HTMLSelectElement).value as JmenoTelesa;
              setX(t);
              zmen({ posun: 0, sklon: 0, otoceni: 0 }, t);
            }}
          >
            {TELESA_REZU.map((k) => (
              <option key={k} value={k}>
                {NAZEV_TELESA[k]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div class="mpr-posuvniky">
        <Posuvnik id="mpr-sklon" popis={<>sklon roviny: <strong>{h.sklon}°</strong>{h.sklon === 0 ? ' (vodorovná)' : h.sklon === 90 ? ' (svislá)' : ''}</>} hodnota={h.sklon} min={0} max={90} krok={5} onZmena={(q) => zmen({ ...h, sklon: q })} />
        <Posuvnik id="mpr-posun" popis={<>posun od středu: <strong>{String(h.posun / 50).replace('.', ',').replace('-', '−')}</strong></>} hodnota={h.posun} min={-100} max={100} krok={5} onZmena={(q) => zmen({ ...h, posun: q })} />
        <Posuvnik id="mpr-otoceni" popis={<>otočení roviny: <strong>{h.otoceni}°</strong></>} hodnota={h.otoceni} min={0} max={90} krok={5} onZmena={(q) => zmen({ ...h, otoceni: q })} />
      </div>
      <div class="mpr-dva">
        <div>
          <Otocna u={u} onZmena={setU} popis={`${NAZEV_TELESA[x]} s řezem.`}>
            <Svg w={m.w} h={m.h} popis={`${NAZEV_TELESA[x]}${v ? `, řez: ${v.nazev}` : ', rovina ho mine'}.`}>
              <KresbaTelesa z={z} rovina={v ? R : undefined} pohled={p} M={m.M} k={m.k} />
            </Svg>
          </Otocna>
          <Odkud u={u} onZmena={setU} />
        </div>
        <div class="mpr-tvar">
          <p class="mpr-popis">Řez při pohledu kolmo na rovinu:</p>
          {v ? <SkutecnyRez z={z} rovina={R} maxW={210} maxH={200} k={m.k} /> : <p>Rovina těleso mine.</p>}
        </div>
      </div>
      <p class="mpr-verdikt" aria-live="polite">
        {v ? v.nazev : 'žádný řez'}
        {pocetStran > 0 && ` (počet protnutých stěn: ${pocetStran})`}
      </p>
      {v && KRIVKY[v.nazev] && <p class="mpr-popis">{KRIVKY[v.nazev]}</p>}
      <p class="mpr-popis">
        <strong>Najdi všechny tvary:</strong>{' '}
        {cile.map((c) => (
          <span key={c} class={`mpr-cil${ma(c) ? ' mpr-nalezen' : ''}`}>
            {ma(c) ? '✓ ' : ''}
            {c}
          </span>
        ))}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------

const KRESLIM: [string, string, ZadaniVrp][] = [
  ['krychle', 'krychle, hrana 4 cm', { teleso: 'krychle', a: '4' }],
  ['kvadr', 'kvádr 5 cm × 4 cm × 3 cm', { teleso: 'kvadr', a: '5', b: '4', c: '3' }],
  ['jehlan', 'čtyřboký jehlan, a = 4 cm, v = 3,5 cm', { teleso: 'jehlan', a: '4', v: '3,5' }],
  ['hranol3', 'trojboký hranol, a = 4 cm, v = 6 cm', { teleso: 'hranol3', a: '4', v: '6' }],
  ['valec', 'válec, r = 2 cm, v = 4 cm', { teleso: 'valec', r: '2', v: '4' }],
  ['kuzel', 'kužel, r = 2 cm, v = 4 cm', { teleso: 'kuzel', r: '2', v: '4' }],
];
function ModelVrp() {
  const [t, setT] = useState(0);
  const [k, setK] = useState(1);
  const kroky = vrpPostup(KRESLIM[t][2]).r.kroky;
  const krok = kroky[k - 1];
  return (
    <>
      <div class="mpr-volby">
        <div>
          <label for="mpr-vrp">Co rýsuješ</label>
          <select
            id="mpr-vrp"
            class="input"
            value={KRESLIM[t][0]}
            onChange={(e) => {
              setT(KRESLIM.findIndex((q) => q[0] === (e.target as HTMLSelectElement).value));
              setK(1);
            }}
          >
            {KRESLIM.map(([q, popis]) => (
              <option key={q} value={q}>
                {popis}
              </option>
            ))}
          </select>
        </div>
        <div>
          <span class="mpr-stitek">Krok</span>
          <Stepper hodnota={k} min={1} max={kroky.length} onZmena={setK} popis="Krok rýsování" format={(v) => `${v} z ${kroky.length}`} />
        </div>
      </div>
      <div class="mpr-krok">
        {krok.teleso ? <ObrazekTeleso o={krok.teleso} /> : null}
        <p aria-live="polite">
          <TextSMat text={krok.popis} />
        </p>
        {krok.latex && <Tex t={krok.latex} blok />}
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------

export default function ModelPromitani({ rezim = 'stavba' }: { rezim?: Rezim }) {
  return (
    <div class="card nastroj model mpr">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NADPIS[rezim]}</h3>
        </div>
      </div>
      {rezim === 'stavba' && <ModelStavby />}
      {rezim === 'sit' && <ModelSite />}
      {rezim === 'rez' && <ModelRezu />}
      {rezim === 'vrp' && <ModelVrp />}
    </div>
  );
}
