import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import ProcentovyPruh from './ProcentovyPruh';
import { ChybaPr, resPr, type PruhZadani, type ReseniPr, type Smer, type ZadaniPr } from '../lib/procenta';

type Rezim = 'cast' | 'zaklad' | 'pocet' | 'zmena' | 'puvodni' | 'oKolik' | 'postupna' | 'prevod';

const NAZVY: Record<Rezim, string> = {
  cast: 'Procentová část',
  zaklad: 'Základ',
  pocet: 'Počet procent',
  zmena: 'Zvýšení a snížení',
  puvodni: 'Původní hodnota',
  oKolik: 'O kolik procent',
  postupna: 'Změny po sobě',
  prevod: 'Převod',
};

const UKAZKY: Record<Rezim, ZadaniPr[]> = {
  cast: [
    { typ: 'cast', z: '350 Kč', p: '20' },
    { typ: 'cast', z: '70 cm', p: '20' },
    { typ: 'cast', z: '200', p: '125' },
    { typ: 'cast', z: '1 500 m', p: '20', promile: true },
  ],
  zaklad: [
    { typ: 'zaklad', c: '9 střel', p: '60' },
    { typ: 'zaklad', c: '250 g', p: '25' },
    { typ: 'zaklad', c: '30 000', p: '25' },
  ],
  pocet: [
    { typ: 'pocet', c: '34 bodů', z: '40 bodů' },
    { typ: 'pocet', c: '1', z: '3' },
    { typ: 'pocet', c: '216', z: '24 000', promile: true },
  ],
  zmena: [
    { typ: 'zmena', z: '1 250 Kč', p: '12', smer: 'sniz' },
    { typ: 'zmena', z: '100 Kč', p: '15', smer: 'zvys' },
    { typ: 'zmena', z: '804 Kč', p: '5', smer: 'sniz' },
  ],
  puvodni: [
    { typ: 'puvodni', nova: '100', p: '25', smer: 'zvys' },
    { typ: 'puvodni', nova: '250 g', p: '75', smer: 'sniz' },
    { typ: 'puvodni', nova: '5 160 Kč', p: '25', smer: 'sniz' },
  ],
  oKolik: [
    { typ: 'oKolik', z: '650 Kč', nova: '455 Kč' },
    { typ: 'oKolik', z: '12 Kč', nova: '15 Kč' },
  ],
  postupna: [
    { typ: 'postupna', z: '4 400 Kč', zmeny: ['+20', '-20'] },
    { typ: 'postupna', z: '8 600 Kč', zmeny: ['-20', '-25'], ptam: 'hodnota' },
    { typ: 'postupna', z: '100 Kč', zmeny: ['+10', '-10'] },
  ],
  prevod: [
    { typ: 'prevod', x: '35 %' },
    { typ: 'prevod', x: '4,5 %' },
    { typ: 'prevod', x: '3 ‰' },
    { typ: 'prevod', x: '3/8' },
    { typ: 'prevod', x: '0,07' },
  ],
};

/** Popisek ukázky na tlačítku. */
function popisUkazky(u: ZadaniPr): string {
  const zn = 'promile' in u && u.promile ? '‰' : '%';
  switch (u.typ) {
    case 'cast':
      return `${u.p}\u00a0${zn} z ${u.z}`;
    case 'zaklad':
      return `${u.p}\u00a0${zn} … ${u.c}`;
    case 'pocet':
      return `${u.c} z ${u.z}`;
    case 'zmena':
      return `${u.z} ${u.smer === 'zvys' ? '+' : '−'} ${u.p}\u00a0%`;
    case 'puvodni':
      return `po ${u.smer === 'zvys' ? 'zvýšení' : 'snížení'} o ${u.p}\u00a0% je ${u.nova}`;
    case 'oKolik':
      return `${u.z} → ${u.nova}`;
    case 'postupna':
      return `${u.z}, ${u.zmeny.map((x) => `${x.replace('-', '−')}\u00a0%`).join(', ')}`;
    case 'prevod':
      return u.x;
  }
}

/** Kalkulačka k tématu 2.47: procentová část, základ, počet procent, změny o procenta, převody. */
export default function KalkulackaProcenta() {
  const [rezim, setRezim] = useState<Rezim>('cast');
  const [promile, setPromile] = useState(false);
  const [smer, setSmer] = useState<Smer>('sniz');
  const [ptam, setPtam] = useState<'procenta' | 'hodnota'>('procenta');
  const [a, setA] = useState('350 Kč');
  const [b, setB] = useState('20');
  const [vysl, setVysl] = useState<ReseniPr | null>(null);
  const [pruh, setPruh] = useState<PruhZadani | null>(null);
  const [chyba, setChyba] = useState('');

  function zadani(rz: Rezim, x: string, y: string, pm: boolean, sm: Smer, pt: 'procenta' | 'hodnota'): ZadaniPr {
    switch (rz) {
      case 'cast':
        return { typ: 'cast', z: x, p: y, promile: pm };
      case 'zaklad':
        return { typ: 'zaklad', c: x, p: y, promile: pm };
      case 'pocet':
        return { typ: 'pocet', c: x, z: y, promile: pm };
      case 'zmena':
        return { typ: 'zmena', z: x, p: y, smer: sm };
      case 'puvodni':
        return { typ: 'puvodni', nova: x, p: y, smer: sm };
      case 'oKolik':
        return { typ: 'oKolik', z: x, nova: y };
      case 'postupna':
        return { typ: 'postupna', z: x, zmeny: y.split(/[;,]\s*|\s+(?=[+−-])/).map((t) => t.trim()).filter(Boolean), ptam: pt };
      case 'prevod':
        return { typ: 'prevod', x };
    }
  }

  function spocitej(z: ZadaniPr) {
    setVysl(null);
    setPruh(null);
    try {
      const x = resPr(z);
      setVysl(x.r);
      setPruh(x.pruh ?? null);
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaPr ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  function nastavUkazku(u: ZadaniPr) {
    switch (u.typ) {
      case 'cast':
        setA(u.z);
        setB(u.p);
        setPromile(!!u.promile);
        break;
      case 'zaklad':
        setA(u.c);
        setB(u.p);
        setPromile(!!u.promile);
        break;
      case 'pocet':
        setA(u.c);
        setB(u.z);
        setPromile(!!u.promile);
        break;
      case 'zmena':
        setA(u.z);
        setB(u.p);
        setSmer(u.smer);
        break;
      case 'puvodni':
        setA(u.nova);
        setB(u.p);
        setSmer(u.smer);
        break;
      case 'oKolik':
        setA(u.z);
        setB(u.nova);
        break;
      case 'postupna':
        setA(u.z);
        setB(u.zmeny.join('; '));
        setPtam(u.ptam ?? 'procenta');
        break;
      case 'prevod':
        setA(u.x);
        break;
    }
    spocitej(u);
  }

  const zn = promile ? '‰' : '%';
  const popisky: Record<Rezim, [string, string?]> = {
    cast: ['Základ (celek)', `Počet ${promile ? 'promile' : 'procent'} (${zn})`],
    zaklad: ['Procentová část', `Počet ${promile ? 'promile' : 'procent'} (${zn})`],
    pocet: ['Procentová část', 'Základ (celek)'],
    zmena: ['Původní hodnota', 'O kolik procent (%)'],
    puvodni: ['Nová hodnota (po změně)', 'O kolik procent (%)'],
    oKolik: ['Původní hodnota', 'Nová hodnota'],
    postupna: ['Původní hodnota', 'Změny v procentech, např. +20; −20'],
    prevod: ['Číslo: 35 %, 3 ‰, 0,35 nebo 3/8'],
  };

  const pole = (id: string, label: string, hodnota: string, set: (v: string) => void) => (
    <div class="kp-pole">
      <label for={id}>{label}</label>
      <input id={id} class="input" value={hodnota} onInput={(e) => set((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
    </div>
  );

  const volba = <T extends string>(stitek: string, hodnota: T, moznosti: [T, string][], nastav: (v: T) => void) => (
    <div class="kp-volba" role="group" aria-label={stitek}>
      <span class="kp-stitek">{stitek}</span>
      {moznosti.map(([v, t]) => (
        <button key={v} type="button" class="chip kp-chip" aria-pressed={hodnota === v} onClick={() => nastav(v)}>
          {t}
        </button>
      ))}
    </div>
  );

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
      </div>
      <div class="kp-rezimy" role="group" aria-label="Co počítat">
        {(Object.keys(NAZVY) as Rezim[]).map((rz) => (
          <button
            key={rz}
            type="button"
            class="chip kp-chip"
            aria-pressed={rezim === rz}
            onClick={() => {
              setRezim(rz);
              setVysl(null);
              setPruh(null);
              setChyba('');
              nastavUkazku(UKAZKY[rz][0]);
            }}
          >
            {NAZVY[rz]}
          </button>
        ))}
      </div>
      <form
        class="kp-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej(zadani(rezim, a, b, promile, smer, ptam));
        }}
      >
        {(rezim === 'cast' || rezim === 'zaklad' || rezim === 'pocet') &&
          volba('počítám v', promile ? 'promile' : 'procenta', [['procenta', 'procentech %'], ['promile', 'promile ‰']], (v) => setPromile(v === 'promile'))}
        {(rezim === 'zmena' || rezim === 'puvodni') && volba('změna', smer, [['zvys', 'zvýšení (zdražení)'], ['sniz', 'snížení (sleva)']], setSmer)}
        {rezim === 'postupna' && volba('hledám', ptam, [['procenta', 'celkovou změnu v %'], ['hodnota', 'konečnou hodnotu']], setPtam)}
        <div class="kp-radek">
          {pole('kp-a', popisky[rezim][0], a, setA)}
          {popisky[rezim][1] && pole('kp-b', popisky[rezim][1]!, b, setB)}
        </div>
        <button class="btn btn-primary kp-btn" type="submit">
          Spočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        Čísla piš s desetinnou čárkou (12,5). K hodnotě můžeš připsat jednotku: <code>350 Kč</code>, <code>70 cm</code>. U procent stačí číslo, znak % psát nemusíš.
        {rezim === 'postupna' && <> Změny odděl středníkem, zvýšení se znaménkem plus, snížení s minus: <code>+20; −20</code>.</>}
      </p>
      <div class="kp-ukazky" role="group" aria-label="Ukázkové příklady">
        {UKAZKY[rezim].map((u) => (
          <button key={popisUkazky(u)} type="button" class="chip kp-chip kp-ukazka" onClick={() => nastavUkazku(u)}>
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
          {pruh && <ProcentovyPruh p={pruh} />}
          <Postup reseni={vysl} />
        </div>
      )}
      <style>{`
        .kp-rezimy { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
        .kp-form { display: flex; flex-direction: column; gap: 8px; }
        .kp-radek { display: flex; flex-wrap: wrap; gap: 12px; }
        .kp-pole { flex: 1 1 160px; min-width: 0; }
        .kp-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kp-volba { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
        .kp-stitek { font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-right: 4px; }
        .kp-chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; min-width: 44px; }
        .kp-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .kp-btn { align-self: flex-start; }
        .kp-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .kp-ukazka { max-width: 100%; white-space: normal; text-align: left; }
        .kalk-vysledek { margin-top: 16px; }
        @media (max-width: 640px) {
          .kp-pole { flex-basis: 100%; }
        }
      `}</style>
    </div>
  );
}
