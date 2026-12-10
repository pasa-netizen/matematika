import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import {
  casZVstupu,
  ChybaC,
  dobaPostup,
  dobaZVstupu,
  jednotkaC,
  MESTA,
  mistoZVstupu,
  nahledC,
  pasmoPostup,
  posunPostup,
  prectiUdajeC,
  prevodPostupC,
  rozlozPostupC,
  textUTC,
  udajeZVstupu,
  type ReseniC,
} from '../lib/cas';

type Rezim = 'prevod' | 'doba' | 'posun' | 'pasmo';

const NAZVY: Record<Rezim, string> = {
  prevod: 'Převod jednotek času',
  doba: 'Kolik času uplyne',
  posun: 'Čas plus a minus doba',
  pasmo: 'Časová pásma',
};

/** Cíle převodu: jedna jednotka, nebo rozklad na víc jednotek. */
const CILE: { id: string; text: string; skupina: 'kratke' | 'kalendar' }[] = [
  { id: 's', text: 's', skupina: 'kratke' },
  { id: 'min', text: 'min', skupina: 'kratke' },
  { id: 'h', text: 'h', skupina: 'kratke' },
  { id: 'den', text: 'dny', skupina: 'kratke' },
  { id: 'tyden', text: 'týdny', skupina: 'kratke' },
  { id: 'h,min', text: 'h a min', skupina: 'kratke' },
  { id: 'min,s', text: 'min a s', skupina: 'kratke' },
  { id: 'h,min,s', text: 'h, min a s', skupina: 'kratke' },
  { id: 'den,h', text: 'dny a h', skupina: 'kratke' },
  { id: 'den,h,min', text: 'dny, h a min', skupina: 'kratke' },
  { id: 'tyden,den', text: 'týdny a dny', skupina: 'kratke' },
  { id: 'mesic', text: 'měsíce', skupina: 'kalendar' },
  { id: 'rok', text: 'roky', skupina: 'kalendar' },
  { id: 'rok,mesic', text: 'roky a měsíce', skupina: 'kalendar' },
];

const UKAZKY: Record<Rezim, string[][]> = {
  prevod: [
    ['2 h 15 min', 'min'],
    ['3/4 h', 'min'],
    ['155 min', 'h,min'],
    ['2,4 h', 'h,min'],
    ['4000 s', 'h,min,s'],
    ['1 den', 's'],
    ['30 měsíců', 'rok,mesic'],
  ],
  doba: [
    ['7.45', '10.20'],
    ['22.40', '6.15'],
    ['13.05', '13.50'],
  ],
  posun: [
    ['14.35', '+', '2 h 50 min'],
    ['22.30', '+', '3 h 45 min'],
    ['9.10', '-', '1 h 25 min'],
  ],
  pasmo: [
    ['10.00', 'praha', 'tokio'],
    ['12.00', 'praha', 'newyork'],
    ['20.00', 'londyn', 'dilli'],
  ],
};

/** Kalkulačka k tématu 2.17: převod jednotek času, doba mezi časy, posun času a časová pásma. */
export default function KalkulackaCas() {
  const [rezim, setRezim] = useState<Rezim>('prevod');
  const [udaj, setUdaj] = useState('2 h 15 min');
  const [cil, setCil] = useState('min');
  const [od, setOd] = useState('7.45');
  const [do_, setDo] = useState('10.20');
  const [cas, setCas] = useState('14.35');
  const [op, setOp] = useState<'+' | '-'>('+');
  const [o, setO] = useState('2 h 50 min');
  const [z, setZ] = useState('praha');
  const [na, setNa] = useState('tokio');
  const [mesic, setMesic] = useState<'leden' | 'cervenec'>('leden');
  const [vysl, setVysl] = useState<ReseniC | null>(null);
  const [chyba, setChyba] = useState('');

  const skupina = prectiUdajeC(udaj)?.[0].j.skupina ?? null;

  function spocitej(s: Partial<{ udaj: string; cil: string; od: string; do: string; cas: string; op: '+' | '-'; o: string; z: string; na: string; mesic: 'leden' | 'cervenec'; rezim: Rezim }> = {}) {
    const v = { udaj, cil, od, do: do_, cas, op, o, z, na, mesic, rezim, ...s };
    setVysl(null);
    try {
      if (v.rezim === 'prevod') {
        const c = udajeZVstupu(v.udaj);
        const js = v.cil.split(',').map(jednotkaC);
        setVysl(js.length === 1 ? prevodPostupC(c, js[0]) : rozlozPostupC(c, js));
      } else if (v.rezim === 'doba') setVysl(dobaPostup(casZVstupu(v.od), casZVstupu(v.do)));
      else if (v.rezim === 'posun') setVysl(posunPostup(casZVstupu(v.cas), v.op, dobaZVstupu(v.o)));
      else setVysl(pasmoPostup(casZVstupu(v.cas), mistoZVstupu(v.z, v.mesic), mistoZVstupu(v.na, v.mesic)));
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaC ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  const nahled = (s: string, r: 'cas' | 'doba') => {
    if (!s.trim()) return null;
    const t = nahledC(s, r);
    return t && (r === 'cas' || /\\text/.test(t)) ? <Tex t={t} /> : <span class="spatny-zapis">?</span>;
  };

  const pole = (id: string, label: string, hodnota: string, set: (v: string) => void, r: 'cas' | 'doba') => (
    <div class="kc-pole">
      <label for={id}>{label}</label>
      <input id={id} class="input" value={hodnota} onInput={(e) => set((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
      <div class="nahled">{nahled(hodnota, r)}</div>
    </div>
  );

  const vyberMesta = (id: string, label: string, hodnota: string, set: (v: string) => void) => (
    <div class="kc-pole">
      <label for={id}>{label}</label>
      <select
        id={id}
        class="input"
        value={hodnota}
        onChange={(e) => {
          const v = (e.target as HTMLSelectElement).value;
          set(v);
          spocitej(id === 'kc-z' ? { z: v } : { na: v });
        }}
      >
        {MESTA.map((m) => (
          <option key={m.id} value={m.id}>
            {m.nazev} ({textUTC(m[mesic])})
          </option>
        ))}
      </select>
    </div>
  );

  function ukazka(u: string[]) {
    if (rezim === 'prevod') {
      setUdaj(u[0]);
      setCil(u[1]);
      spocitej({ udaj: u[0], cil: u[1] });
    } else if (rezim === 'doba') {
      setOd(u[0]);
      setDo(u[1]);
      spocitej({ od: u[0], do: u[1] });
    } else if (rezim === 'posun') {
      setCas(u[0]);
      setOp(u[1] as '+' | '-');
      setO(u[2]);
      spocitej({ cas: u[0], op: u[1] as '+' | '-', o: u[2] });
    } else {
      setCas(u[0]);
      setZ(u[1]);
      setNa(u[2]);
      spocitej({ cas: u[0], z: u[1], na: u[2] });
    }
  }

  const popisUkazky = (u: string[]) => {
    if (rezim === 'prevod') return `${u[0]} → ${CILE.find((c) => c.id === u[1])!.text}`;
    if (rezim === 'doba') return `${u[0]} až ${u[1]}`;
    if (rezim === 'posun') return `${u[0]} ${u[1] === '-' ? '−' : '+'} ${u[2]}`;
    return `${u[0]} ${MESTA.find((m) => m.id === u[1])!.nazev} → ${MESTA.find((m) => m.id === u[2])!.nazev}`;
  };

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
        <div class="seg kc-seg" role="group" aria-label="Co počítat">
          {(['prevod', 'doba', 'posun', 'pasmo'] as Rezim[]).map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={rezim === r}
              onClick={() => {
                setRezim(r);
                setVysl(null);
                setChyba('');
              }}
            >
              {{ prevod: 'Převod', doba: 'Doba', posun: 'Posun', pasmo: 'Pásma' }[r]}
            </button>
          ))}
        </div>
      </div>
      <form
        class="kc-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {rezim === 'prevod' && pole('kc-udaj', 'Údaj', udaj, setUdaj, 'doba')}
        {rezim === 'doba' && (
          <>
            {pole('kc-od', 'Od (čas)', od, setOd, 'cas')}
            {pole('kc-do', 'Do (čas)', do_, setDo, 'cas')}
          </>
        )}
        {rezim === 'posun' && (
          <>
            {pole('kc-cas', 'Čas', cas, setCas, 'cas')}
            <div class="kc-pole kc-op">
              <span class="kc-label" id="kc-op-l">
                Znaménko
              </span>
              <div class="seg" role="group" aria-labelledby="kc-op-l">
                <button type="button" aria-pressed={op === '+'} onClick={() => setOp('+')}>
                  +
                </button>
                <button type="button" aria-pressed={op === '-'} onClick={() => setOp('-')}>
                  −
                </button>
              </div>
            </div>
            {pole('kc-o', 'Doba', o, setO, 'doba')}
          </>
        )}
        {rezim === 'pasmo' && (
          <>
            {pole('kc-cas2', 'Čas', cas, setCas, 'cas')}
            {vyberMesta('kc-z', 'Kde', z, setZ)}
            {vyberMesta('kc-na', 'Kolik je', na, setNa)}
          </>
        )}
        <button class="btn btn-primary kc-btn" type="submit">
          Spočítat
        </button>
      </form>
      {rezim === 'prevod' && (
        <div class="kc-cile" role="group" aria-label="Převést na">
          <span class="kc-stitek">na</span>
          {CILE.filter((c) => !skupina || c.skupina === skupina).map((c) => (
            <button
              key={c.id}
              type="button"
              class="chip kc-chip"
              aria-pressed={cil === c.id}
              onClick={() => {
                setCil(c.id);
                spocitej({ cil: c.id });
              }}
            >
              {c.text}
            </button>
          ))}
        </div>
      )}
      {rezim === 'pasmo' && (
        <div class="kc-cile" role="group" aria-label="Roční období">
          <span class="kc-stitek">měsíc</span>
          {(['leden', 'cervenec'] as const).map((m) => (
            <button
              key={m}
              type="button"
              class="chip kc-chip"
              aria-pressed={mesic === m}
              onClick={() => {
                setMesic(m);
                spocitej({ mesic: m });
              }}
            >
              {m === 'leden' ? 'leden (zimní čas)' : 'červenec (letní čas)'}
            </button>
          ))}
        </div>
      )}
      <p class="napoveda-vstupu">
        {rezim === 'prevod' && (
          <>
            Piš číslo a jednotku: <code>2,5 h</code>, <code>3/4 h</code>, <code>90 min</code>, <code>2 h 35 min</code>, <code>3 dny 4 h</code>, <code>2 roky 5 měsíců</code>. Roky a měsíce se na dny nepřevádějí, protože měsíce mají různý počet dní.
          </>
        )}
        {(rezim === 'doba' || rezim === 'posun' || rezim === 'pasmo') && (
          <>
            Čas piš s tečkou nebo dvojtečkou: <code>7.45</code> nebo <code>7:45</code>
            {rezim === 'posun' ? (
              <>
                , dobu s jednotkami: <code>2 h 50 min</code>
              </>
            ) : null}
            .{rezim === 'pasmo' ? ' Posuny měst jsou z databáze časových pásem pro leden a červenec.' : ''}
          </>
        )}
      </p>
      <div class="kc-ukazky" role="group" aria-label="Ukázkové příklady">
        {UKAZKY[rezim].map((u) => (
          <button key={u.join('|')} type="button" class="chip kc-ukazka" onClick={() => ukazka(u)}>
            {popisUkazky(u)}
          </button>
        ))}
      </div>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          <Postup reseni={vysl} />
        </div>
      )}
      <style>{`
        .kc-seg { flex-wrap: wrap; }
        .kc-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kc-pole { flex: 1 1 150px; min-width: 0; }
        .kc-pole label, .kc-label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kc-op { flex: 0 0 auto; }
        .kc-pole select.input { width: 100%; }
        .kc-btn { margin-top: 28px; }
        .kc-cile { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin: 8px 0; }
        .kc-stitek { font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-right: 4px; }
        .kc-chip, .kc-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; min-width: 44px; }
        .kc-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .kc-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .kc-pole { flex-basis: 100%; }
          .kc-op { flex-basis: auto; }
          .kc-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
