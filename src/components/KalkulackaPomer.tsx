import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import Dilky from './Dilky';
import {
  ChybaPom,
  cisloZVstupu,
  jednotkaZVstupu,
  mapaPostup,
  meritkoZVstupu,
  nahledPom,
  pomerZVstupu,
  prectiClen,
  prectiPomer,
  rozdelPostup,
  skutecnostPostup,
  texC,
  udajZVstupu,
  umeraPostup,
  umeraZVstupu,
  urcitPostup,
  zakladniPostup,
  zmenaPostup,
  type DilkyZadani,
  type ReseniPom,
} from '../lib/pomer';
import { prectiUdaj, texU } from '../lib/jednotky';
import { plusR, textR } from '../lib/mocniny-deseti';

type Rezim = 'zakladni' | 'rozdel' | 'zmena' | 'umera' | 'meritko';
type Druh = 'skutecnost' | 'mapa' | 'urcit';

const NAZVY: Record<Rezim, string> = {
  zakladni: 'Základní tvar poměru',
  rozdel: 'Rozdělení v poměru',
  zmena: 'Zvětšení a zmenšení v poměru',
  umera: 'Úměra: neznámý člen',
  meritko: 'Měřítko plánu a mapy',
};

const UKAZKY: Record<Rezim, string[][]> = {
  zakladni: [['24 : 36'], ['0,6 : 2'], ['3/4 : 5/6'], ['2 m : 40 cm'], ['12 : 18 : 30']],
  rozdel: [['56', '3 : 5'], ['1080', '2 : 3 : 4'], ['5', '1 : 9'], ['100', '1 : 2']],
  zmena: [['300', '5 : 3'], ['400', '3 : 4'], ['120', '10 : 6']],
  umera: [['3 : 4 = x : 12'], ['3 : x = 27 : 18'], ['5 : 2 = 7,5 : x']],
  meritko: [
    ['skutecnost', '1 : 50 000', '4 cm', 'km'],
    ['skutecnost', '1 : 100', '6,5 cm', 'm'],
    ['mapa', '1 : 25 000', '3 km', 'cm'],
    ['urcit', '1 : 1', '6 cm', '3 km'],
    ['urcit', '1 : 1', '4 cm', '8 mm'],
  ],
};

const DRUHY: Record<Druh, string> = {
  skutecnost: 'skutečná vzdálenost',
  mapa: 'vzdálenost na mapě',
  urcit: 'urči měřítko',
};

/** Kalkulačka k tématu 2.45: základní tvar, rozdělení, zvětšení a zmenšení, úměra, měřítko. */
export default function KalkulackaPomer() {
  const [rezim, setRezim] = useState<Rezim>('zakladni');
  const [pomer, setPomer] = useState('24 : 36');
  const [cislo, setCislo] = useState('56');
  const [pomer2, setPomer2] = useState('3 : 5');
  const [umera, setUmera] = useState('3 : 4 = x : 12');
  const [druh, setDruh] = useState<Druh>('skutecnost');
  const [meritko, setMeritko] = useState('1 : 50 000');
  const [vzd, setVzd] = useState('4 cm');
  const [vzd2, setVzd2] = useState('3 km');
  const [na, setNa] = useState('km');
  const [vysl, setVysl] = useState<ReseniPom | null>(null);
  const [dilky, setDilky] = useState<DilkyZadani | null>(null);
  const [chyba, setChyba] = useState('');

  type Stav = { rezim: Rezim; pomer: string; cislo: string; pomer2: string; umera: string; druh: Druh; meritko: string; vzd: string; vzd2: string; na: string };
  function spocitej(s: Partial<Stav> = {}) {
    const v: Stav = { rezim, pomer, cislo, pomer2, umera, druh, meritko, vzd, vzd2, na, ...s };
    setVysl(null);
    setDilky(null);
    try {
      if (v.rezim === 'zakladni') {
        const p = prectiPomer(v.pomer);
        if (!p) throw new ChybaPom(`Poměru „${v.pomer}“ nerozumím. Piš členy oddělené dvojtečkou, třeba 24 : 36, 0,6 : 2, 3/4 : 5/6 nebo 2 m : 40 cm.`);
        setVysl(zakladniPostup(p.cleny, p.jednotky));
      } else if (v.rezim === 'rozdel') {
        const c = cisloZVstupu(v.cislo, 'Celku');
        const p = pomerZVstupu(v.pomer2);
        const res = rozdelPostup(c, p);
        setVysl(res);
        const soucet = p.reduce(plusR);
        if (p.every((x) => x.j === 1n) && soucet.c <= 30n) setDilky({ cleny: p.map((x) => Number(x.c)), celek: textR(c), dilek: textR(res.dilek!) });
      } else if (v.rezim === 'zmena') setVysl(zmenaPostup(cisloZVstupu(v.cislo), pomerZVstupu(v.pomer2)));
      else if (v.rezim === 'umera') setVysl(umeraPostup(umeraZVstupu(v.umera)));
      else if (v.druh === 'skutecnost') setVysl(skutecnostPostup(udajZVstupu(v.vzd), meritkoZVstupu(v.meritko), jednotkaZVstupu(v.na)));
      else if (v.druh === 'mapa') setVysl(mapaPostup(udajZVstupu(v.vzd2), meritkoZVstupu(v.meritko), jednotkaZVstupu(v.na)));
      else setVysl(urcitPostup(udajZVstupu(v.vzd), udajZVstupu(v.vzd2)));
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaPom ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  const spatne = <span class="spatny-zapis">?</span>;
  const nahledPomeru = (t: string) => (t.trim() ? (nahledPom(t, 'pomer') ? <Tex t={nahledPom(t, 'pomer')!} /> : spatne) : null);
  const nahledCisla = (t: string) => {
    if (!t.trim()) return null;
    const c = prectiClen(t);
    return c ? <Tex t={texC(c)} /> : spatne;
  };
  const nahledUdaje = (t: string) => {
    if (!t.trim()) return null;
    const u = prectiUdaj(t);
    return u ? <Tex t={texU(u.x, u.j)} /> : spatne;
  };
  const nahledUmery = (t: string) => {
    if (!t.trim()) return null;
    try {
      const c = umeraZVstupu(t);
      return <Tex t={`${c.slice(0, 2).map((x) => (x ? texC(x) : 'x')).join(' : ')} = ${c.slice(2).map((x) => (x ? texC(x) : 'x')).join(' : ')}`} />;
    } catch {
      return spatne;
    }
  };

  const pole = (id: string, label: string, hodnota: string, set: (v: string) => void, nahled: (t: string) => unknown) => (
    <div class="kp-pole">
      <label for={id}>{label}</label>
      <input id={id} class="input" value={hodnota} onInput={(e) => set((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
      <div class="nahled">{nahled(hodnota) as never}</div>
    </div>
  );

  function ukazka(u: string[]) {
    if (rezim === 'zakladni') {
      setPomer(u[0]);
      spocitej({ pomer: u[0] });
    } else if (rezim === 'rozdel' || rezim === 'zmena') {
      setCislo(u[0]);
      setPomer2(u[1]);
      spocitej({ cislo: u[0], pomer2: u[1] });
    } else if (rezim === 'umera') {
      setUmera(u[0]);
      spocitej({ umera: u[0] });
    } else {
      const d = u[0] as Druh;
      setDruh(d);
      if (d === 'skutecnost') {
        setMeritko(u[1]);
        setVzd(u[2]);
        setNa(u[3]);
        spocitej({ druh: d, meritko: u[1], vzd: u[2], na: u[3] });
      } else if (d === 'mapa') {
        setMeritko(u[1]);
        setVzd2(u[2]);
        setNa(u[3]);
        spocitej({ druh: d, meritko: u[1], vzd2: u[2], na: u[3] });
      } else {
        setVzd(u[2]);
        setVzd2(u[3]);
        spocitej({ druh: d, vzd: u[2], vzd2: u[3] });
      }
    }
  }

  const popisUkazky = (u: string[]) => {
    if (rezim === 'zakladni' || rezim === 'umera') return u[0];
    if (rezim === 'rozdel') return `${u[0]} v poměru ${u[1]}`;
    if (rezim === 'zmena') return `${u[0]} v poměru ${u[1]}`;
    if (u[0] === 'skutecnost') return `${u[2]} v ${u[1]} → ${u[3]}`;
    if (u[0] === 'mapa') return `${u[2]} v ${u[1]} → ${u[3]}`;
    return `${u[2]} na mapě, ${u[3]} ve skutečnosti`;
  };

  const ciloveJednotky = druh === 'mapa' ? ['mm', 'cm', 'dm'] : ['mm', 'cm', 'm', 'km'];

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
        <div class="seg kp-seg" role="group" aria-label="Co počítat">
          {(['zakladni', 'rozdel', 'zmena', 'umera', 'meritko'] as Rezim[]).map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={rezim === r}
              onClick={() => {
                setRezim(r);
                setVysl(null);
                setDilky(null);
                setChyba('');
              }}
            >
              {{ zakladni: 'Tvar', rozdel: 'Rozdělit', zmena: 'Změnit', umera: 'Úměra', meritko: 'Měřítko' }[r]}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'meritko' && (
        <div class="kp-cile" role="group" aria-label="Co hledáš">
          <span class="kp-stitek">hledám</span>
          {(['skutecnost', 'mapa', 'urcit'] as Druh[]).map((d) => (
            <button
              key={d}
              type="button"
              class="chip kp-chip"
              aria-pressed={druh === d}
              onClick={() => {
                setDruh(d);
                const nove = d === 'mapa' ? 'cm' : na === 'cm' || na === 'mm' ? 'km' : na;
                setNa(nove);
                setVysl(null);
                setChyba('');
              }}
            >
              {DRUHY[d]}
            </button>
          ))}
        </div>
      )}
      <form
        class="kp-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {rezim === 'zakladni' && pole('kp-pomer', 'Poměr', pomer, setPomer, nahledPomeru)}
        {(rezim === 'rozdel' || rezim === 'zmena') && (
          <>
            {pole('kp-cislo', rezim === 'rozdel' ? 'Celek' : 'Číslo', cislo, setCislo, nahledCisla)}
            {pole('kp-pomer2', 'V poměru', pomer2, setPomer2, nahledPomeru)}
          </>
        )}
        {rezim === 'umera' && pole('kp-umera', 'Úměra (neznámou piš x)', umera, setUmera, nahledUmery)}
        {rezim === 'meritko' && (
          <>
            {druh !== 'urcit' && pole('kp-meritko', 'Měřítko', meritko, setMeritko, nahledPomeru)}
            {druh !== 'mapa' && pole('kp-vzd', 'Na mapě (plánu)', vzd, setVzd, nahledUdaje)}
            {druh !== 'skutecnost' && pole('kp-vzd2', 'Ve skutečnosti', vzd2, setVzd2, nahledUdaje)}
          </>
        )}
        <button class="btn btn-primary kp-btn" type="submit">
          Spočítat
        </button>
      </form>
      {rezim === 'meritko' && druh !== 'urcit' && (
        <div class="kp-cile" role="group" aria-label="Výsledek v jednotkách">
          <span class="kp-stitek">výsledek v</span>
          {ciloveJednotky.map((j) => (
            <button
              key={j}
              type="button"
              class="chip kp-chip"
              aria-pressed={na === j}
              onClick={() => {
                setNa(j);
                spocitej({ na: j });
              }}
            >
              {j}
            </button>
          ))}
        </div>
      )}
      <p class="napoveda-vstupu">
        {rezim === 'zakladni' && (
          <>
            Členy odděl dvojtečkou: <code>24 : 36</code>, <code>0,6 : 2</code>, <code>3/4 : 5/6</code>, <code>12 : 18 : 30</code>. Můžeš psát i jednotky: <code>2 m : 40 cm</code>.
          </>
        )}
        {rezim === 'rozdel' && (
          <>
            Celek je číslo, třeba <code>56</code> nebo <code>2,5</code>. Poměr může mít dva i víc členů: <code>3 : 5</code>, <code>2 : 3 : 4</code>.
          </>
        )}
        {rezim === 'zmena' && <>První člen poměru patří k novému číslu, druhý k původnímu: zvětšení v poměru <code>5 : 3</code>, zmenšení v poměru <code>3 : 4</code>.</>}
        {rezim === 'umera' && (
          <>
            Napiš dva poměry spojené rovnítkem a místo neznámého členu <code>x</code>: <code>3 : 4 = x : 12</code>.
          </>
        )}
        {rezim === 'meritko' && (
          <>
            Měřítko piš <code>1 : 50 000</code>, zvětšení <code>5 : 1</code>. Vzdálenost s jednotkou: <code>4 cm</code>, <code>2,5 km</code>.
          </>
        )}
      </p>
      <div class="kp-ukazky" role="group" aria-label="Ukázkové příklady">
        {UKAZKY[rezim].map((u) => (
          <button key={u.join('|')} type="button" class="chip kp-ukazka" onClick={() => ukazka(u)}>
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
          {dilky && <Dilky d={dilky} ukazDilek />}
          <Postup reseni={vysl} />
        </div>
      )}
      <style>{`
        .kp-seg { flex-wrap: wrap; }
        .kp-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kp-pole { flex: 1 1 150px; min-width: 0; }
        .kp-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kp-btn { margin-top: 28px; }
        .kp-cile { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin: 8px 0; }
        .kp-stitek { font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-right: 4px; }
        .kp-chip, .kp-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; min-width: 44px; }
        .kp-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .kp-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .seg.kp-seg { grid-auto-flow: row; grid-template-columns: repeat(3, 1fr); }
          .kp-pole { flex-basis: 100%; }
          .kp-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
