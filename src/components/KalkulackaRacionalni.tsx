import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import OsaRacionalni, { type BodQ } from './OsaRacionalni';
import { nsn, zkrat, type Zlomek } from '../lib/zlomky';
import {
  ChybaQ,
  naDesetinnePostupQ,
  naZlomekPostupQ,
  periodickePostup,
  porovnejPostupQ,
  prectiSeznamQ,
  prectiVyrazQ,
  q,
  resVypocetQ,
  seradPostupQ,
  texQ,
  texUQ,
  type Q,
  type ReseniQ,
} from '../lib/racionalni';

type Rezim = 'vypocet' | 'porovnat' | 'seradit' | 'perioda' | 'prevod';

const REZIMY: { id: Rezim; nazev: string }[] = [
  { id: 'vypocet', nazev: 'Výpočet' },
  { id: 'porovnat', nazev: 'Porovnat' },
  { id: 'seradit', nazev: 'Seřadit' },
  { id: 'perioda', nazev: 'Periodické → zlomek' },
  { id: 'prevod', nazev: 'Zlomek ↔ desetinné' },
];

const UKAZKY: Record<Rezim, string[]> = {
  vypocet: ['-1/2 + 1/3', '1/4 - 2/3', '-2,5 - 1,3', '(-2/3) · 9/4', '(-3/4) : (-9/8)', '-2 4/5 + 1/2', '(1/2 - 3/4) · (-4)'],
  porovnat: ['-3/4 ? -2/3', '-0,7 ? -3/4', '2/3 ? 0,67'],
  seradit: ['1/3; -0,7; -3/4; 0,34; 11/32'],
  perioda: ['0,(3)', '0,(12)', '0,8(3)', '2,0(305)', '-1,(6)'],
  prevod: ['-0,75', '-3/5', '-5/6', '2 3/8'],
};

const NAPOVEDA: Record<Rezim, string> = {
  vypocet: 'Zlomek piš 3/4, smíšené číslo s mezerou 2 1/3, desetinné číslo s čárkou 2,5, periodické číslo se závorkou 0,8(3). Záporné číslo za znaménkem dej do závorky: 1/2 - (-1/3). Násobení piš *, dělení dvojtečkou.',
  porovnat: 'Napiš dvě čísla, třeba -3/4 a -0,7.',
  seradit: 'Čísla odděl středníkem (čárka je desetinná): -3/4; -0,7; 1/3.',
  perioda: 'Periodu napiš do závorky: 0,(3) je 0,333…, 0,8(3) je 0,8333…',
  prevod: 'Desetinné číslo převedu na zlomek, zlomek nebo smíšené číslo na desetinné číslo.',
};

/** Rozsah osy pro body (celá čísla, aspoň −2 až 2). */
function rozsahOsy(h: Zlomek[]): { od: number; do: number; dily: number } | null {
  const max = Math.max(2, ...h.map((z) => Math.ceil(Math.abs(z.c / z.j))));
  if (max > 6) return null;
  const L = h.reduce((s, z) => nsn(s, zkrat(z).j), 1);
  return { od: -max, do: max, dily: L <= 12 ? L : 1 };
}

interface Vysledek {
  r: ReseniQ;
  body?: BodQ[];
}

/** Kalkulačka k tématu 2.12: výpočty s racionálními čísly, porovnání, seřazení, periodické číslo na zlomek. */
export default function KalkulackaRacionalni() {
  const [rezim, setRezim] = useState<Rezim>('vypocet');
  const [vstup, setVstup] = useState('-1/2 + 1/3');
  const [a, setA] = useState('-3/4');
  const [b, setB] = useState('-2/3');
  const [metoda, setMetoda] = useState<'posun' | 'pravidlo'>('posun');
  const [vysl, setVysl] = useState<Vysledek | null>(null);
  const [chyba, setChyba] = useState('');

  function prepni(r: Rezim) {
    setRezim(r);
    setVysl(null);
    setChyba('');
    const u = UKAZKY[r][0];
    if (r === 'porovnat') {
      const [x, y] = u.split(' ? ');
      setA(x);
      setB(y);
    } else setVstup(u);
  }

  function spocitej(s = vstup, x = a, y = b, m = metoda) {
    setVysl(null);
    try {
      if (rezim === 'vypocet') {
        setVysl({ r: resVypocetQ(prectiVyrazQ(s)) });
      } else if (rezim === 'porovnat') {
        const A = q(x);
        const B = q(y);
        setVysl({
          r: porovnejPostupQ(A, B),
          body: [
            { h: A.h, barva: 'var(--frac-a)' },
            { h: B.h, barva: 'var(--frac-b)', radek: Math.abs(A.h.c / A.h.j - B.h.c / B.h.j) < 0.6 ? 1 : 0 },
          ],
        });
      } else if (rezim === 'seradit') {
        const c = prectiSeznamQ(s);
        if (!c || c.length < 2) throw new ChybaQ('Napiš aspoň dvě čísla oddělená středníkem, třeba -3/4; -0,7; 1/3.');
        if (c.length > 8) throw new ChybaQ('Zadej nejvýš 8 čísel.');
        setVysl({ r: seradPostupQ(c) });
      } else if (rezim === 'perioda') {
        const x0 = q(s);
        if (x0.zapis !== 'periodicke') throw new ChybaQ('Napiš periodické číslo s periodou v závorce, třeba 0,8(3).');
        setVysl({ r: periodickePostup(x0, m) });
      } else {
        const x0: Q = q(s);
        if (x0.zapis === 'periodicke') setVysl({ r: periodickePostup(x0, m) });
        else if (x0.zapis === 'desetinne') setVysl({ r: naZlomekPostupQ(x0) });
        else if (x0.zapis === 'cele') throw new ChybaQ('Celé číslo už je zapsané desetinně i jako zlomek se jmenovatelem 1. Zkus zlomek nebo desetinné číslo.');
        else setVysl({ r: naDesetinnePostupQ(x0) });
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof Error && e.message ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  let nahled = null;
  if (rezim !== 'porovnat' && vstup.trim()) {
    try {
      const t = rezim === 'vypocet' ? texUQ(prectiVyrazQ(vstup)) : rezim === 'seradit' ? (prectiSeznamQ(vstup) ?? []).map(texQ).join(';\\; ') : texQ(q(vstup));
      nahled = t ? <Tex t={t} /> : <span class="spatny-zapis">?</span>;
    } catch {
      nahled = <span class="spatny-zapis">?</span>;
    }
  }
  const nahledCisla = (s: string) => {
    try {
      return <Tex t={texQ(q(s))} />;
    } catch {
      return s.trim() ? <span class="spatny-zapis">?</span> : null;
    }
  };

  const osa = vysl?.body ? rozsahOsy(vysl.body.map((x) => x.h)) : null;

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Racionální čísla</h3>
        </div>
      </div>
      <div class="seg kr-rezimy" role="group" aria-label="Co spočítat">
        {REZIMY.map((r) => (
          <button key={r.id} type="button" aria-pressed={rezim === r.id} onClick={() => prepni(r.id)}>
            {r.nazev}
          </button>
        ))}
      </div>
      <form
        class="ko-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {rezim === 'porovnat' ? (
          <>
            <div class="ko-pole kr-dve">
              <label for="kr-a">První číslo</label>
              <input id="kr-a" class="input" value={a} onInput={(e) => setA((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
              <div class="nahled">{nahledCisla(a)}</div>
            </div>
            <div class="ko-pole kr-dve">
              <label for="kr-b">Druhé číslo</label>
              <input id="kr-b" class="input" value={b} onInput={(e) => setB((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
              <div class="nahled">{nahledCisla(b)}</div>
            </div>
          </>
        ) : (
          <div class="ko-pole">
            <label for="kr-vstup">{rezim === 'vypocet' ? 'Příklad' : rezim === 'seradit' ? 'Čísla' : 'Číslo'}</label>
            <input
              id="kr-vstup"
              class="input"
              value={vstup}
              onInput={(e) => setVstup((e.target as HTMLInputElement).value)}
              autoComplete="off"
              autoCapitalize="off"
              spellcheck={false}
            />
            <div class="nahled">{nahled}</div>
          </div>
        )}
        <button class="btn btn-primary ko-btn" type="submit">
          {rezim === 'porovnat' ? 'Porovnat' : rezim === 'seradit' ? 'Seřadit' : rezim === 'vypocet' ? 'Vypočítat' : 'Převést'}
        </button>
      </form>
      {rezim === 'perioda' && (
        <div class="seg kr-metoda" role="group" aria-label="Postup">
          {(['posun', 'pravidlo'] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={metoda === m}
              onClick={() => {
                setMetoda(m);
                if (vysl) spocitej(vstup, a, b, m);
              }}
            >
              {m === 'posun' ? 'Posunem čárky' : 'Zkratkou s devítkami'}
            </button>
          ))}
        </div>
      )}
      <p class="napoveda-vstupu">{NAPOVEDA[rezim]}</p>
      <div class="ko-ukazky" role="group" aria-label="Ukázkové příklady">
        {UKAZKY[rezim].map((s) => (
          <button
            key={s}
            type="button"
            class="chip ko-ukazka"
            onClick={() => {
              if (rezim === 'porovnat') {
                const [x, y] = s.split(' ? ');
                setA(x);
                setB(y);
                spocitej(vstup, x, y);
              } else {
                setVstup(s);
                spocitej(s);
              }
            }}
          >
            {s.replace(/-/g, '−').replace(/\*/g, '·')}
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
          {vysl.body && osa && <OsaRacionalni od={osa.od} do={osa.do} dily={osa.dily} body={vysl.body} popis={`Číselná osa s porovnávanými čísly.`} />}
          <Postup reseni={vysl.r} smisene={false} />
        </div>
      )}
      <style>{`
        .kr-rezimy { display: flex; margin-bottom: 12px; flex-wrap: wrap; }
        .kr-rezimy button { flex: 1 1 auto; }
        .kr-metoda { margin: 8px 0 0; }
        .ko-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .ko-pole { flex: 1 1 240px; min-width: 0; }
        .ko-pole.kr-dve { flex: 1 1 140px; }
        .ko-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .ko-btn { margin-top: 28px; }
        .ko-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .ko-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .ko-pole { flex-basis: 100%; }
          .ko-pole.kr-dve { flex-basis: calc(50% - 6px); }
          .ko-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
