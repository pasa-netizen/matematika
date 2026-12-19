import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import { Hranol, Jehlan, Kuzel, SitJehlanu, SitKuzele, Valec } from './ObrazekTeleso';
import { jehlanPostup, kuzelPostup, prectiJK } from '../lib/jehlan-kuzel-koule';
import { texR } from '../lib/mocniny-deseti';

/**
 * Interaktivní model k tématu 2.26 (RVP ZV9-005 Splněno: povrch pravidelného čtyřbokého jehlanu;
 * ZV9-008 Splněno: síť jehlanu a kužele): jehlan a jeho síť s pravoúhlým trojúhelníkem, ze kterého
 * se Pythagorovou větou spočítá stěnová výška, a kužel a jeho síť (výseč s obloukem 2πr); objem
 * jehlanu a kužele jako třetina hranolu a válce (třikrát přelít); koule vepsaná do válce: kužel,
 * koule a válec mají objemy v poměru 1 : 2 : 3 (Wikipedie: opsaný válec má 3/2 objemu i povrchu
 * koule), povrch koule je plášť válce. Čísla počítá
 * knihovna jehlan-kuzel-koule.ts, stejně jako kalkulačka.
 */

type Rezim = 'sit' | 'tretina' | 'koule';

const REZIMY: [Rezim, string, string][] = [
  ['sit', 'Plášť a síť', 'Plášť: těleso a jeho síť'],
  ['tretina', 'Objem', 'Objem: třetina hranolu nebo válce'],
  ['koule', 'Koule', 'Koule ve válci'],
];

const D = (x: number) => prectiJK(String(x).replace('.', ','), 'cm');
const cz = (x: number, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toString().replace('.', '{,}');

export default function ModelJehlan({ vychozi, teleso }: { vychozi?: Rezim; teleso?: 'jehlan' | 'kuzel' }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi ?? 'sit');
  const nadpis = REZIMY.find((x) => x[0] === rezim)![2];
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{nadpis}</h3>
        </div>
        <div class="seg mj-hlseg" role="group" aria-label="Model">
          {REZIMY.map(([id, kratce]) => (
            <button key={id} type="button" aria-pressed={rezim === id} onClick={() => setRezim(id)}>
              {kratce}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'sit' && <Sit vychozi={teleso} />}
      {rezim === 'tretina' && <Tretina vychozi={teleso} />}
      {rezim === 'koule' && <KouleVeValci />}
      <style>{`
        .mj-hlseg { max-width: 100%; flex-wrap: wrap; }
        .mj-volby { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; justify-content: center; margin-bottom: 10px; }
        .mj-volba { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-weight: 600; color: var(--ink-2); max-width: 100%; }
        .mj-posuvnik { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 420px; margin: 0 auto 10px; }
        .mj-posuvnik label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .mj-posuvnik input[type=range] { width: 100%; min-width: 0; }
        .mj-hodnota { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 2.5em; text-align: right; }
        .mj-obrazky { display: flex; flex-wrap: wrap; gap: 8px 24px; justify-content: center; align-items: center; }
        .mj-obrazky > * { flex: 1 1 200px; max-width: 320px; min-width: 0; }
        .mj-obrazky svg { display: block; width: 100%; height: auto; margin: 0 auto; }
        .mj-rovnice { font-size: 1.05rem; text-align: center; overflow-x: auto; overflow-y: hidden; margin-top: 8px; }
        .mj-rovnice > * { display: block; margin: 4px 0; white-space: nowrap; }
        .mj-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .mj-bok { fill: var(--frac-a-soft); stroke: var(--ink); stroke-width: 2; stroke-linejoin: round; }
        .mj-kruh { fill: var(--frac-b-soft); stroke: var(--ink); stroke-width: 2; }
        .mj-kuz { fill: var(--frac-c-soft); stroke: var(--ink); stroke-width: 2; stroke-linejoin: round; }
        .mj-obrazky text { font-family: var(--font); font-size: 13px; fill: var(--ink-2); }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Plášť a síť: jehlan, nebo kužel

function Sit({ vychozi }: { vychozi?: 'jehlan' | 'kuzel' }) {
  const [teleso, setTeleso] = useState<'jehlan' | 'kuzel'>(vychozi ?? 'jehlan');
  const [a, setA] = useState(6);
  const [v, setV] = useState(4);
  const [rr, setR] = useState(3);
  const [vk, setVk] = useState(4);
  return (
    <>
      <div class="mj-volby">
        <div class="seg" role="group" aria-label="Těleso">
          <button type="button" aria-pressed={teleso === 'jehlan'} onClick={() => setTeleso('jehlan')}>
            jehlan
          </button>
          <button type="button" aria-pressed={teleso === 'kuzel'} onClick={() => setTeleso('kuzel')}>
            kužel
          </button>
        </div>
      </div>
      {teleso === 'jehlan' ? <SitJehlan a={a} setA={setA} v={v} setV={setV} /> : <SitKuzel rr={rr} setR={setR} v={vk} setV={setVk} />}
    </>
  );
}

function SitJehlan({ a, setA, v, setV }: { a: number; setA: (x: number) => void; v: number; setV: (x: number) => void }) {
  const A = D(a);
  const H = D(v);
  const vs = jehlanPostup(A, 'v', H, 'vs', { mist: 2 });
  const vs2 = v * v + (a / 2) ** 2;
  const presne = Number.isInteger(Math.sqrt(vs2) * 100);
  const pl = jehlanPostup(A, 'v', H, 'Spl', { mist: 2 });
  const S = jehlanPostup(A, 'v', H, 'S', { mist: 2 });
  const vsN = Math.sqrt(vs2);
  const zn = presne ? '=' : '\\doteq';
  return (
    <>
      <div class="mj-volby">
        <label class="mj-volba">
          Hrana a <Stepper hodnota={a / 2} min={1} max={6} onZmena={(k) => setA(2 * k)} format={(k) => String(2 * k)} popis="Podstavná hrana v cm" />
          cm
        </label>
        <label class="mj-volba">
          Výška v <Stepper hodnota={v} min={1} max={12} onZmena={setV} popis="Výška jehlanu v cm" />
          cm
        </label>
      </div>
      <div class="mj-obrazky">
        <div>
          <Jehlan o={{ a, v, popisA: `a = ${a}`, popisV: `v = ${v}`, popisVs: 'v_s', trojuhelnik: 'vs' }} maxW={230} maxH={190} />
        </div>
        <div>
          <SitJehlanu o={{ a, vs: vsN, popisA: 'a', popisVs: 'v_s' }} maxW={260} maxH={250} />
        </div>
      </div>
      <div class="mj-rovnice">
        <Tex t={`v_s = \\sqrt{${v}^2 + ${texR(D(a / 2).x)}^2} = \\sqrt{${texR(D(vs2).x)}} ${zn} ${texR(vs.vysl)}\\ \\text{cm}`} />
        <Tex t={`S_{pl} = 4 \\cdot \\frac{a \\cdot v_s}{2} ${zn} ${texR(pl.vysl)}\\ \\text{cm}^2`} />
        <Tex t={`S ${zn} ${a * a} + ${texR(pl.vysl)} ${presne ? '=' : '\\doteq'} ${texR(S.vysl)}\\ \\text{cm}^2`} />
      </div>
      <p class="mj-komentar">
        Barevný trojúhelník uvnitř jehlanu je pravoúhlý: odvěsny jsou výška v a polovina hrany, přepona je stěnová výška vₛ. Stejně dlouhá je výška každého trojúhelníku v síti. Plášť tvoří čtyři takové trojúhelníky, povrch je navíc čtvercová podstava. {presne ? '' : 'Odmocnina tady nevyšla přesně, mezivýsledky v kalkulačce nezaokrouhluj.'}
      </p>
    </>
  );
}

function SitKuzel({ rr, setR, v, setV }: { rr: number; setR: (x: number) => void; v: number; setV: (x: number) => void }) {
  const z = { r: D(rr), v: D(v) };
  const s = kuzelPostup(z, 's', { mist: 2 });
  const s2 = rr * rr + v * v;
  const sN = Math.sqrt(s2);
  const presne = Number.isInteger(sN);
  const pl = kuzelPostup(z, 'Spl', { mist: 2 });
  const S = kuzelPostup(z, 'S', { mist: 2 });
  const uhel = (360 * rr) / sN;
  return (
    <>
      <div class="mj-volby">
        <label class="mj-volba">
          Poloměr r <Stepper hodnota={rr} min={1} max={8} onZmena={setR} popis="Poloměr podstavy v cm" />
          cm
        </label>
        <label class="mj-volba">
          Výška v <Stepper hodnota={v} min={1} max={12} onZmena={setV} popis="Výška kužele v cm" />
          cm
        </label>
      </div>
      <div class="mj-obrazky">
        <div>
          <Kuzel o={{ r: rr, v, popisR: `r = ${rr}`, popisV: `v = ${v}`, popisS: 's', trojuhelnik: true }} maxW={220} maxH={190} />
        </div>
        <div>
          <SitKuzele o={{ r: rr, s: sN, popisR: 'r', popisS: 's' }} maxW={240} maxH={250} />
        </div>
      </div>
      <div class="mj-rovnice">
        <Tex t={`s = \\sqrt{${rr}^2 + ${v}^2} = \\sqrt{${s2}} ${presne ? '=' : '\\doteq'} ${texR(s.vysl)}\\ \\text{cm}`} />
        <Tex t={`S_{pl} = \\pi \\cdot r \\cdot s \\doteq ${texR(pl.vysl)}\\ \\text{cm}^2`} />
        <Tex t={`S = \\pi r^2 + \\pi r s \\doteq ${texR(S.vysl)}\\ \\text{cm}^2`} />
        <Tex t={`\\text{úhel výseče: } 360° \\cdot \\frac{r}{s} \\doteq ${cz(uhel, 1)}°`} />
      </div>
      <p class="mj-komentar">
        Plášť kužele se rozvine do kruhové výseče. Její poloměr je strana kužele s, oblouk je dlouhý jako obvod podstavy 2πr. Obsah výseče je π · r · s. Výpočty jsou s π ≐ 3,14. Zkus kužel snížit: výseč se rozevře skoro do celého kruhu.
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Objem: třikrát přelít jehlan do hranolu (kužel do válce)

function Tretina({ vychozi }: { vychozi?: 'jehlan' | 'kuzel' }) {
  const [teleso, setTeleso] = useState<'jehlan' | 'kuzel'>(vychozi ?? 'jehlan');
  const [n, setN] = useState(0);
  const a = 4;
  const v = 5;
  const podstava: [number, number][] = [
    [0, 0],
    [a, 0],
    [a, a],
    [0, a],
  ];
  return (
    <>
      <div class="mj-volby">
        <div class="seg" role="group" aria-label="Těleso">
          <button type="button" aria-pressed={teleso === 'jehlan'} onClick={() => setTeleso('jehlan')}>
            jehlan a hranol
          </button>
          <button type="button" aria-pressed={teleso === 'kuzel'} onClick={() => setTeleso('kuzel')}>
            kužel a válec
          </button>
        </div>
      </div>
      <div class="mj-posuvnik">
        <label for="mj-n">Přelito</label>
        <input id="mj-n" type="range" min={0} max={3} value={n} onInput={(e) => setN(Number((e.target as HTMLInputElement).value))} />
        <span class="mj-hodnota">{n}×</span>
      </div>
      <div class="mj-obrazky">
        <div>
          {teleso === 'jehlan' ? (
            <Jehlan o={{ a, v, popisA: 'a', popisV: 'v', plast: true }} maxW={200} maxH={170} />
          ) : (
            <Kuzel o={{ r: a / 2, v, popisR: 'r', popisV: 'v', dolu: true, voda: v }} maxW={200} maxH={170} />
          )}
        </div>
        <div>
          {teleso === 'jehlan' ? (
            <Hranol o={{ podstava, v, stoji: true, otevreno: 'podstava', vyska: 'v', strany: ['a', '', '', ''], vypln: n > 0 ? { podstava, v: (n * v) / 3 } : undefined }} maxW={220} maxH={170} />
          ) : (
            <Valec o={{ r: a / 2, v, popisR: 'r', popisV: 'v', bezVika: true, voda: (n * v) / 3 }} maxW={220} maxH={170} />
          )}
        </div>
      </div>
      <div class="mj-rovnice">
        {teleso === 'jehlan' ? (
          <>
            <Tex t={`V_{hranol} = S_p \\cdot v`} />
            {n === 3 && <Tex t={`V_{jehlan} = \\frac{1}{3} \\cdot S_p \\cdot v`} />}
          </>
        ) : (
          <>
            <Tex t={`V_{válec} = \\pi \\cdot r^2 \\cdot v`} />
            {n === 3 && <Tex t={`V_{kužel} = \\frac{1}{3} \\cdot \\pi \\cdot r^2 \\cdot v`} />}
          </>
        )}
      </div>
      <p class="mj-komentar">
        {teleso === 'jehlan'
          ? n < 3
            ? `Jehlan a hranol mají stejnou čtvercovou podstavu i výšku. Jehlan naplníme vodou a přelijeme do hranolu. Posouvej jezdec. Hladina je zatím ve ${n === 0 ? 'nule' : n === 1 ? 'třetině' : 'dvou třetinách'} výšky.`
            : 'Hranol je plný po třetím přelití. Do hranolu se vejdou přesně tři jehlany se stejnou podstavou a výškou. Objem jehlanu je proto třetina objemu hranolu.'
          : n < 3
            ? `Kužel a válec mají stejnou podstavu i výšku. Kornout plný vody přelijeme do válce. Hladina je zatím ve ${n === 0 ? 'nule' : n === 1 ? 'třetině' : 'dvou třetinách'} výšky.`
            : 'Válec je plný po třetím přelití. Objem kužele je třetina objemu válce se stejnou podstavou a výškou.'}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Koule ve válci (Archimédés)

function KouleVeValci() {
  const [rr, setR] = useState(3);
  const [ukaz, setUkaz] = useState<'objem' | 'povrch'>('objem');
  const r3 = rr ** 3;
  const W = 260;
  const R = 70;
  const x0 = W / 2 - R;
  const y0 = 14;
  return (
    <>
      <div class="mj-volby">
        <label class="mj-volba">
          Poloměr r <Stepper hodnota={rr} min={1} max={6} onZmena={setR} popis="Poloměr koule v cm" />
          cm
        </label>
        <div class="seg" role="group" aria-label="Co porovnat">
          <button type="button" aria-pressed={ukaz === 'objem'} onClick={() => setUkaz('objem')}>
            objem
          </button>
          <button type="button" aria-pressed={ukaz === 'povrch'} onClick={() => setUkaz('povrch')}>
            povrch
          </button>
        </div>
      </div>
      <div class="mj-obrazky">
        <div style={{ maxWidth: '280px' }}>
          <svg viewBox={`0 0 ${W} ${2 * R + y0 + 30}`} role="img" aria-label="Pohled z boku: válec s poloměrem r a výškou 2r, v něm koule s poloměrem r a kužel se stejnou podstavou a výškou jako válec.">
            <rect x={x0} y={y0} width={2 * R} height={2 * R} class="mj-bok" />
            <circle cx={W / 2} cy={y0 + R} r={R} class="mj-kruh" />
            {ukaz === 'objem' && <polygon points={`${x0},${y0 + 2 * R} ${x0 + 2 * R},${y0 + 2 * R} ${W / 2},${y0}`} class="mj-kuz" fill-opacity="0.75" />}
            <text x={x0 + 2 * R + 6} y={y0 + R + 4}>
              2r
            </text>
            <text x={W / 2} y={y0 + 2 * R + 20} text-anchor="middle">
              průměr 2r
            </text>
          </svg>
        </div>
      </div>
      <div class="mj-rovnice">
        {ukaz === 'objem' ? (
          <>
            <Tex t={`V_{válec} = \\pi \\cdot r^2 \\cdot 2r = 2\\pi r^3 = ${2 * r3}\\pi\\ \\text{cm}^3`} />
            <Tex t={`V_{koule} = \\frac{4}{3}\\pi r^3 = ${(4 * r3) % 3 === 0 ? `${(4 * r3) / 3}\\pi` : `\\frac{${4 * r3}\\pi}{3}`}\\ \\text{cm}^3`} />
            <Tex t={`V_{kužel} = \\frac{1}{3}\\pi r^2 \\cdot 2r = ${(2 * r3) % 3 === 0 ? `${(2 * r3) / 3}\\pi` : `\\frac{${2 * r3}\\pi}{3}`}\\ \\text{cm}^3`} />
            <Tex t={`V_{kužel} : V_{koule} : V_{válec} = 1 : 2 : 3`} />
          </>
        ) : (
          <>
            <Tex t={`S_{koule} = 4 \\cdot \\pi \\cdot ${rr}^2 = ${4 * rr * rr}\\pi\\ \\text{cm}^2`} />
            <Tex t={`S_{pl\\,válce} = 2 \\cdot \\pi \\cdot ${rr} \\cdot ${2 * rr} = ${4 * rr * rr}\\pi\\ \\text{cm}^2`} />
          </>
        )}
      </div>
      <p class="mj-komentar">
        {ukaz === 'objem'
          ? 'Koule je vepsaná do válce s poloměrem r a výškou 2r. Kužel má stejnou podstavu i výšku jako válec, takže má třetinu jeho objemu. Koule má dvě třetiny objemu válce. Kužel a koule dohromady mají stejný objem jako válec.'
          : 'Povrch koule je přesně stejně velký jako plášť válce, do kterého je koule vepsaná. Proto je to čtyřikrát obsah kruhu se stejným poloměrem: 4 · π · r².'}
      </p>
    </>
  );
}
