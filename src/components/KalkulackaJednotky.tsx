import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import { ChybaJ, JEDNOTKY, nahledJ, porovnejPostup, prectiSlozeny, prectiUdaj, prevodPostup, slozenyPostup, udajZVstupu, type Druh, type ReseniJ } from '../lib/jednotky';

type Rezim = 'prevod' | 'porovnej';

const UKAZKY_PREVOD: [string, string][] = [
  ['3,5 km', 'm'],
  ['2 m 35 cm', 'cm'],
  ['250 cm2', 'm2'],
  ['2,5 ha', 'm2'],
  ['1,5 l', 'cm3'],
  ['350 ml', 'dm3'],
  ['55 palců', 'cm'],
  ['1 mi', 'km'],
];
const UKAZKY_POROVNEJ: [string, string][] = [
  ['0,5 km', '480 m'],
  ['30 dm2', '0,5 m2'],
  ['2 l', '2 dm3'],
];

/** cm2 → cm², dm3 → dm³ (pro popisky ukázek) */
const mocniny = (s: string) => s.replace(/([a-z])2\b/g, '$1²').replace(/([a-z])3\b/g, '$1³');

/** Druh veličiny ze zadání (jeden údaj, nebo složený), nebo null. */
function druhZadani(s: string): Druh | null {
  const u = prectiUdaj(s);
  if (u) return u.j.druh;
  const c = prectiSlozeny(s);
  return c ? c[0].j.druh : null;
}

/** Kalkulačka k tématu 2.16: převod údaje na jinou jednotku a porovnání dvou údajů s postupem. */
export default function KalkulackaJednotky() {
  const [rezim, setRezim] = useState<Rezim>('prevod');
  const [zadani, setZadani] = useState('3,5 km');
  const [na, setNa] = useState('m');
  const [b, setB] = useState('480 m');
  const [vysl, setVysl] = useState<ReseniJ | null>(null);
  const [chyba, setChyba] = useState('');

  const druh = druhZadani(zadani);
  const cile = JEDNOTKY.filter((j) => j.druh === druh);

  function spocitej(z = zadani, n = na, bb = b, rz = rezim) {
    setVysl(null);
    try {
      if (rz === 'porovnej') setVysl(porovnejPostup(udajZVstupu(z), udajZVstupu(bb)));
      else {
        const j = JEDNOTKY.find((x) => x.id === n);
        if (!j) throw new ChybaJ('Vyber jednotku, na kterou chceš převádět.');
        const u = prectiUdaj(z);
        const c = u ? null : prectiSlozeny(z);
        if (!u && !c) throw new ChybaJ(`Zápisu „${z}“ nerozumím. Piš číslo a jednotku, třeba 3,5 km, 250 cm2, 1,5 l nebo 2 m 35 cm.`);
        setVysl(u ? prevodPostup(u.x, u.j, j) : slozenyPostup(c!, j));
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaJ ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  const nahled = (s: string) => {
    if (!s.trim()) return null;
    const t = nahledJ(s);
    return t && /\\text/.test(t) ? <Tex t={t} /> : <span class="spatny-zapis">?</span>;
  };

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>{rezim === 'prevod' ? 'Převod jednotek' : 'Porovnání údajů'}</h3>
        </div>
        <div class="seg" role="group" aria-label="Co počítat">
          <button
            type="button"
            aria-pressed={rezim === 'prevod'}
            onClick={() => {
              setRezim('prevod');
              setVysl(null);
            }}
          >
            Převod
          </button>
          <button
            type="button"
            aria-pressed={rezim === 'porovnej'}
            onClick={() => {
              setRezim('porovnej');
              setVysl(null);
            }}
          >
            Porovnání
          </button>
        </div>
      </div>
      <form
        class="kj-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kj-pole">
          <label for="kj-a">{rezim === 'prevod' ? 'Údaj' : 'První údaj'}</label>
          <input id="kj-a" class="input" value={zadani} onInput={(e) => setZadani((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
          <div class="nahled">{nahled(zadani)}</div>
        </div>
        {rezim === 'porovnej' && (
          <div class="kj-pole">
            <label for="kj-b">Druhý údaj</label>
            <input id="kj-b" class="input" value={b} onInput={(e) => setB((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
            <div class="nahled">{nahled(b)}</div>
          </div>
        )}
        <button class="btn btn-primary kj-btn" type="submit">
          {rezim === 'prevod' ? 'Převést' : 'Porovnat'}
        </button>
      </form>
      {rezim === 'prevod' && cile.length > 0 && (
        <div class="kj-cile" role="group" aria-label="Převést na jednotku">
          <span class="kj-stitek">na</span>
          {cile.map((j) => (
            <button
              key={j.id}
              type="button"
              class="chip kj-chip"
              aria-pressed={na === j.id}
              onClick={() => {
                setNa(j.id);
                spocitej(zadani, j.id);
              }}
            >
              {j.text}
            </button>
          ))}
        </div>
      )}
      <p class="napoveda-vstupu">
        Piš číslo a jednotku: <code>3,5 km</code>, <code>250 cm2</code> nebo <code>250 cm^2</code>, <code>1,5 l</code>, <code>2 dm3</code>, i složený údaj <code>2 m 35 cm</code>. Umí délku (km, m, dm, cm, mm), obsah (km², ha, a, m², dm², cm², mm²), objem (m³, hl, l, dl, cl, ml, dm³, cm³, mm³) a palce, stopy, yardy a míle (<code>in</code>, <code>ft</code>, <code>yd</code>, <code>mi</code>).
      </p>
      <div class="kj-ukazky" role="group" aria-label="Ukázkové příklady">
        {(rezim === 'prevod' ? UKAZKY_PREVOD : UKAZKY_POROVNEJ).map(([x, y]) => (
          <button
            key={x + y}
            type="button"
            class="chip kj-ukazka"
            onClick={() => {
              setZadani(x);
              if (rezim === 'prevod') setNa(y);
              else setB(y);
              spocitej(x, rezim === 'prevod' ? y : na, rezim === 'prevod' ? b : y);
            }}
          >
            {mocniny(rezim === 'prevod' ? `${x} → ${y}` : `${x} a ${y}`)}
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
        .kj-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kj-pole { flex: 1 1 200px; min-width: 0; }
        .kj-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kj-btn { margin-top: 28px; }
        .kj-cile { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin: 8px 0; }
        .kj-stitek { font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-right: 4px; }
        .kj-chip, .kj-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; min-width: 44px; }
        .kj-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .kj-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .kj-pole { flex-basis: 100%; }
          .kj-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
