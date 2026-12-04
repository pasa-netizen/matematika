import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import {
  ChybaQ,
  perNaZlomekPostup,
  porovnejPostupQ,
  prectiQ,
  prectiSeznamQ,
  prectiVypocetQ,
  resVypocetQ,
  seradPostupQ,
  texQ,
  texU,
  type ReseniQ,
} from '../lib/racionalni';

type Rezim = 'vypocet' | 'porovnej' | 'serad' | 'perioda';

const REZIMY: { id: Rezim; nazev: string; popis: string; vychozi: string; ukazky: string[]; stitek: string }[] = [
  {
    id: 'vypocet',
    nazev: 'Výpočet',
    popis: 'Zlomky, desetinná, smíšená i periodická čísla se znaménky. Záporné číslo za znaménkem dej do závorky. Násobení piš * nebo ·, dělení dvojtečkou :.',
    vychozi: '(-3/4) + 5/6',
    ukazky: ['(-3/4) + 5/6', '-5/6 - (-1/4)', '-2,5 + 1,75', '(-0,4) · (-0,3)', '(-3/4) : 9/8', '0,(3) + 1/6', '(-1/2 + 3/4) · (-2/5)', '-0,5 · 4 + 1,2'],
    stitek: 'Příklad',
  },
  {
    id: 'porovnej',
    nazev: 'Porovnání',
    popis: 'Napiš dvě čísla oddělená středníkem.',
    vychozi: '-2/3; -3/4',
    ukazky: ['-2/3; -3/4', '-2,5; -2,45', '-0,5; -1/3', '2/3; 0,67', '-0,(3); -0,3'],
    stitek: 'Dvě čísla',
  },
  {
    id: 'serad',
    nazev: 'Seřazení',
    popis: 'Napiš čísla oddělená středníkem. Seřadí je od nejmenšího po největší.',
    vychozi: '-3/4; 0,5; -0,7; 1/3; -1',
    ukazky: ['-3/4; 0,5; -0,7; 1/3; -1', '-1 1/2; -1,45; -3/2; 0; -0,(6)'],
    stitek: 'Čísla',
  },
  {
    id: 'perioda',
    nazev: 'Periodické → zlomek',
    popis: 'Periodu napiš do závorky: 0,(3) je 0,333…, 0,8(3) je 0,8333…',
    vychozi: '0,8(3)',
    ukazky: ['0,(3)', '0,(45)', '2,(6)', '0,8(3)', '1,05(28)', '-0,1(6)', '0,(9)'],
    stitek: 'Periodické číslo',
  },
];

function spocitej(rezim: Rezim, s: string): ReseniQ {
  if (rezim === 'vypocet') return resVypocetQ(prectiVypocetQ(s));
  if (rezim === 'perioda') {
    const x = prectiQ(s);
    if (!x) throw new ChybaQ('Tomuhle zápisu nerozumím. Periodické číslo piš s periodou v závorce, třeba 0,8(3).');
    if (!x.r) throw new ChybaQ('To není periodické číslo. Periodu napiš do závorky, třeba 0,8(3).');
    return perNaZlomekPostup(x.r);
  }
  const cisla = prectiSeznamQ(s);
  if (!cisla) throw new ChybaQ('Tomuhle zápisu nerozumím. Čísla odděl středníkem, třeba -2/3; -0,75.');
  if (rezim === 'porovnej') {
    if (cisla.length !== 2) throw new ChybaQ('Napiš právě dvě čísla oddělená středníkem.');
    return porovnejPostupQ(cisla[0], cisla[1]);
  }
  if (cisla.length < 2 || cisla.length > 8) throw new ChybaQ('Napiš dvě až osm čísel oddělených středníkem.');
  return seradPostupQ(cisla);
}

function nahledTex(rezim: Rezim, s: string): string | null {
  try {
    if (rezim === 'vypocet') return texU(prectiVypocetQ(s));
    if (rezim === 'perioda') {
      const x = prectiQ(s);
      return x ? texQ(x) : null;
    }
    const c = prectiSeznamQ(s);
    return c ? c.map(texQ).join(';\\; ') : null;
  } catch {
    return null;
  }
}

/** Kalkulačka k tématu 2.12: výpočty, porovnání, seřazení a periodická čísla krok za krokem. */
export default function KalkulackaRacionalni() {
  const [rezim, setRezim] = useState<Rezim>('vypocet');
  const R = REZIMY.find((x) => x.id === rezim)!;
  const [vstup, setVstup] = useState(R.vychozi);
  const [vysl, setVysl] = useState<ReseniQ | null>(null);
  const [chyba, setChyba] = useState('');

  function proved(s = vstup, rz = rezim) {
    setVysl(null);
    try {
      setVysl(spocitej(rz, s));
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaQ ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  function prepni(r: Rezim) {
    const x = REZIMY.find((y) => y.id === r)!;
    setRezim(r);
    setVstup(x.vychozi);
    setVysl(null);
    setChyba('');
  }

  const nahled = vstup.trim() ? nahledTex(rezim, vstup) : null;

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Racionální čísla</h3>
        </div>
      </div>
      <div class="seg kr-rezimy" role="group" aria-label="Co počítat">
        {REZIMY.map((x) => (
          <button key={x.id} type="button" aria-pressed={rezim === x.id} onClick={() => prepni(x.id)}>
            {x.nazev}
          </button>
        ))}
      </div>
      <form
        class="ko-form"
        onSubmit={(e) => {
          e.preventDefault();
          proved();
        }}
      >
        <div class="ko-pole">
          <label for="kr-vstup">{R.stitek}</label>
          <input
            id="kr-vstup"
            class="input"
            value={vstup}
            onInput={(e) => setVstup((e.target as HTMLInputElement).value)}
            autoComplete="off"
            autoCapitalize="off"
            spellcheck={false}
          />
          <div class="nahled">{vstup.trim() ? nahled ? <Tex t={nahled} /> : <span class="spatny-zapis">?</span> : null}</div>
        </div>
        <button class="btn btn-primary ko-btn" type="submit">
          {rezim === 'vypocet' ? 'Vypočítat' : rezim === 'porovnej' ? 'Porovnat' : rezim === 'serad' ? 'Seřadit' : 'Převést'}
        </button>
      </form>
      <p class="napoveda-vstupu">{R.popis} Zlomek piš <code>3/4</code>, smíšené číslo <code>1 1/2</code>, desetinné číslo <code>2,5</code>.</p>
      <div class="ko-ukazky" role="group" aria-label="Ukázkové příklady">
        {R.ukazky.map((s) => (
          <button
            key={s}
            type="button"
            class="chip ko-ukazka"
            onClick={() => {
              setVstup(s);
              proved(s);
            }}
          >
            {s.replace(/-/g, '−')}
          </button>
        ))}
      </div>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          {chyba}
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          <Postup reseni={vysl} />
        </div>
      )}
      <style>{`
        .kr-rezimy { margin-bottom: 12px; flex-wrap: wrap; }
        .ko-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .ko-pole { flex: 1 1 240px; min-width: 0; }
        .ko-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .ko-btn { margin-top: 28px; }
        .ko-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .ko-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .kr-rezimy { grid-auto-flow: row; grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .ko-pole { flex-basis: 100%; }
          .ko-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
