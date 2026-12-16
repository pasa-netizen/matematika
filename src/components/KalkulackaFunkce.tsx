import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import {
  ChybaF,
  extremPostup,
  grafZBodu,
  hodnotaPostup,
  monotoniePostup,
  oboryPostup,
  prectiFunkci,
  tabulkaFunkcePostup,
  tabulkaPredpisuPostup,
  xPostup,
  type Bod,
  type ReseniF,
} from '../lib/funkce';
import { precti, type Zlomek } from '../lib/zlomky';
import { ChybaV } from '../lib/vyrazy';
import { ChybaP } from '../lib/poradi';

type Rezim = 'tabulka' | 'funkce' | 'graf';

const REZIMY: [Rezim, string][] = [
  ['tabulka', 'Tabulka z předpisu'],
  ['funkce', 'Je to funkce?'],
  ['graf', 'Čtení z grafu'],
];

const POPISY: Record<Rezim, string> = {
  tabulka: 'Zadej předpis funkce (i třeba y = x^2 - 3 nebo y = 12/x) a čísla x oddělená středníkem. Kalkulačka dosadí, sestaví tabulku a nakreslí graf.',
  funkce: 'Zadej tabulku: první řádek (čísla x) a druhý řádek (čísla y), oddělená středníkem. Kalkulačka zjistí, jestli tabulka popisuje funkci, a určí definiční obor a obor hodnot.',
  graf: 'Zadej body grafu zleva doprava, třeba z grafu v učebnici. Kalkulačka je spojí lomenou čarou a přečte z grafu hodnotu pro dané x, všechna x pro danou hodnotu, největší a nejmenší hodnotu, kde funkce roste a klesá a definiční obor a obor hodnot.',
};

const UKAZKY: Partial<Record<Rezim, [string, string][]>> = {
  tabulka: [
    ['y = x^2 - 3', '-2; -1; 0; 1; 2'],
    ['y = 12/x', '-6; -3; -2; 2; 3; 6'],
    ['y = (x - 1)^2', '-1; 0; 1; 2; 3'],
    ['y = 2x + 1', '-2; 0; 2'],
  ],
};

function cislo(s: string, co: string): number {
  const p = precti(s.trim());
  if (!p) throw new ChybaF(`${co}: čísla „${s.trim()}“ nerozumím. Piš třeba 3, -2, 2,5 nebo 2/3.`);
  return p.hodnota.c / p.hodnota.j;
}
function zlomek(s: string, co: string): Zlomek {
  const p = precti(s.trim());
  if (!p) throw new ChybaF(`${co}: čísla „${s.trim()}“ nerozumím. Piš třeba 3, -2, 2,5 nebo 2/3.`);
  return p.hodnota;
}
const seznam = (s: string) => s.split(';').map((t) => t.trim()).filter(Boolean);

/** Body „[0; 4], [2; 3]“ (desetinná čárka uvnitř čísel nevadí, souřadnice odděluje středník). */
function prectiBody(s: string): Bod[] {
  const m = [...s.matchAll(/\[([^\]]*)\]/g)];
  if (!m.length) throw new ChybaF('Napiš body v hranatých závorkách, souřadnice odděl středníkem: [0; 4], [2; 3], [4; 6].');
  return m.map((x) => {
    const c = x[1].split(';');
    if (c.length !== 2) throw new ChybaF(`Bod [${x[1]}]: napiš dvě souřadnice oddělené středníkem, třeba [2; 3].`);
    return [cislo(c[0], 'Bod'), cislo(c[1], 'Bod')] as Bod;
  });
}

/** Kalkulačka k tématu 2.57: tabulka podle předpisu, je tabulka funkcí (D, H), čtení z grafu zadaného body. */
export default function KalkulackaFunkce() {
  const [rezim, setRezim] = useState<Rezim>('tabulka');
  const [predpis, setPredpis] = useState('y = x^2 - 3');
  const [xs, setXs] = useState('-2; -1; 0; 1; 2');
  const [spojit, setSpojit] = useState(true);
  const [tx, setTx] = useState('1; 2; 5; 7; 9');
  const [ty, setTy] = useState('2; 4; 5; 3; 3');
  const [body, setBody] = useState('[0; 4], [2; 3], [4; 2], [6; 2], [8; 5], [10; 9], [12; 12], [14; 14], [16; 13], [18; 10], [20; 7], [22; 5], [24; 4]');
  const [gx, setGx] = useState('10');
  const [gy, setGy] = useState('5');
  const [vysl, setVysl] = useState<{ nadpis: string; r: ReseniF }[] | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej(rz = rezim, pr = predpis, x = xs, sp = spojit) {
    setVysl(null);
    try {
      if (rz === 'tabulka') {
        if (!pr.trim()) throw new ChybaF('Napiš předpis funkce, třeba y = x^2 - 3.');
        const f = prectiFunkci(pr);
        const c = seznam(x);
        if (!c.length) throw new ChybaF(`Napiš čísla ${f.x} oddělená středníkem, třeba -2; 0; 2.`);
        if (c.length > 9) throw new ChybaF('Napiš nejvýš 9 čísel.');
        setVysl([{ nadpis: '', r: tabulkaPredpisuPostup(f, c.map((t) => zlomek(t, 'Tabulka')), { graf: sp ? 'cara' : 'body' }) }]);
      } else if (rz === 'funkce') {
        const a = seznam(tx).map((t) => cislo(t, 'Čísla x'));
        const b = seznam(ty).map((t) => cislo(t, 'Čísla y'));
        if (!a.length) throw new ChybaF('Napiš čísla x oddělená středníkem, třeba 1; 2; 5.');
        if (a.length !== b.length) throw new ChybaF(`Čísel x je ${a.length} a čísel y ${b.length}. Každé x potřebuje své y.`);
        if (a.length > 12) throw new ChybaF('Napiš nejvýš 12 sloupců.');
        setVysl([{ nadpis: '', r: tabulkaFunkcePostup(a, b) }]);
      } else {
        const b = prectiBody(body);
        if (b.length < 2) throw new ChybaF('Graf potřebuje aspoň dva body.');
        if (b.length > 25) throw new ChybaF('Napiš nejvýš 25 bodů.');
        const serazene = [...b].sort((p, q) => p[0] - q[0]);
        for (let i = 1; i < serazene.length; i++) if (serazene[i][0] === serazene[i - 1][0]) throw new ChybaF(`Dva body mají stejné x = ${serazene[i][0]}. K jednomu x patří u funkce jen jedno y.`);
        const g = grafZBodu(b);
        const vys: { nadpis: string; r: ReseniF }[] = [];
        if (gx.trim()) vys.push({ nadpis: `Hodnota pro x = ${gx.trim()}`, r: hodnotaPostup(g, cislo(gx, 'x')) });
        if (gy.trim()) vys.push({ nadpis: `Pro která x je y = ${gy.trim()}`, r: xPostup(g, cislo(gy, 'y')) });
        vys.push({ nadpis: 'Největší hodnota', r: extremPostup(g, 'max') });
        vys.push({ nadpis: 'Nejmenší hodnota', r: extremPostup(g, 'min') });
        vys.push({ nadpis: 'Kde funkce roste a kde klesá', r: monotoniePostup(g) });
        vys.push({ nadpis: 'Definiční obor a obor hodnot', r: oboryPostup(g) });
        setVysl(vys);
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaV || e instanceof ChybaP ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  let nahled: string | null = null;
  if (rezim === 'tabulka' && predpis.trim()) {
    try {
      nahled = prectiFunkci(predpis).zadaniTex;
    } catch {
      nahled = null;
    }
  }
  const pole = (id: string, popis: string, hodnota: string, nastav: (v: string) => void, male = false) => (
    <div class={`kfn-pole${male ? ' kfn-male' : ''}`}>
      <label for={id}>{popis}</label>
      <input id={id} class="input" value={hodnota} onInput={(e) => nastav((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
    </div>
  );

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Funkce, tabulka a graf</h3>
        </div>
      </div>
      <div class="seg kfn-seg" role="group" aria-label="Co počítat">
        {REZIMY.map(([k, text]) => (
          <button
            key={k}
            type="button"
            aria-pressed={rezim === k}
            onClick={() => {
              setRezim(k);
              setVysl(null);
              setChyba('');
            }}
          >
            {text}
          </button>
        ))}
      </div>
      <p class="kfn-popis">{POPISY[rezim]}</p>
      <form
        class="kfn-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {rezim === 'tabulka' && (
          <>
            {pole('kfn-p', 'Předpis funkce', predpis, setPredpis)}
            {pole('kfn-xs', 'Čísla x (oddělená středníkem)', xs, setXs)}
            <label class="kfn-zaskrt">
              <input type="checkbox" checked={spojit} onChange={(e) => setSpojit((e.target as HTMLInputElement).checked)} /> spojit body čarou (x může být i mezi čísly)
            </label>
            <div class="nahled kfn-nahled">{predpis.trim() ? nahled ? <Tex t={nahled} /> : <span class="spatny-zapis">?</span> : null}</div>
          </>
        )}
        {rezim === 'funkce' && (
          <>
            {pole('kfn-tx', 'První řádek: čísla x', tx, setTx)}
            {pole('kfn-ty', 'Druhý řádek: čísla y', ty, setTy)}
          </>
        )}
        {rezim === 'graf' && (
          <>
            {pole('kfn-body', 'Body grafu', body, setBody)}
            {pole('kfn-gx', 'Hodnota pro x =', gx, setGx, true)}
            {pole('kfn-gy', 'Kdy je y =', gy, setGy, true)}
          </>
        )}
        <button class="btn btn-primary" type="submit">
          Spočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        {rezim === 'graf' ? (
          <>
            Bod piš <code>[2; 3]</code>: nejdřív x, pak y, desetinnou čárku čárkou (<code>[1,5; 2]</code>). Políčka pro x a y můžeš nechat prázdná.
          </>
        ) : (
          <>
            Čísla odděluj středníkem, desetinnou čárku piš čárkou. Mocninu piš stříškou (<code>x^2</code>), zlomek lomítkem (<code>12/x</code>).
          </>
        )}
      </p>
      {UKAZKY[rezim] && (
        <div class="kfn-ukazky" role="group" aria-label="Ukázky">
          {UKAZKY[rezim]!.map(([u, c]) => (
            <button
              key={u}
              type="button"
              class="chip kfn-ukazka"
              onClick={() => {
                setPredpis(u);
                setXs(c);
                spocitej(rezim, u, c);
              }}
            >
              <Tex t={prectiFunkci(u).zadaniTex} />
            </button>
          ))}
        </div>
      )}
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          {vysl.map((v, i) => (
            <div key={i} class="kfn-cast">
              {v.nadpis && <p class="reseni-nadpis">{v.nadpis}</p>}
              <Postup reseni={v.r} />
            </div>
          ))}
        </div>
      )}
      <style>{`
        .kfn-popis { margin: 10px 0; color: var(--ink-2); }
        .kfn-form { display: flex; flex-wrap: wrap; gap: 10px 12px; align-items: flex-end; }
        .kfn-pole { flex: 1 1 220px; min-width: 0; }
        .kfn-male { flex: 1 1 110px; }
        .kfn-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kfn-zaskrt { flex-basis: 100%; display: flex; gap: 8px; align-items: center; color: var(--ink-2); font-size: .95rem; }
        .kfn-zaskrt input { width: 20px; height: 20px; accent-color: var(--accent); }
        .kfn-nahled { flex-basis: 100%; overflow-x: auto; }
        .seg.kfn-seg { max-width: 100%; }
        @media (max-width: 560px) { .seg.kfn-seg { display: grid; grid-template-columns: 1fr; } }
        .kfn-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .kfn-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; max-width: 100%; overflow-x: auto; }
        .kfn-cast + .kfn-cast { margin-top: 18px; padding-top: 12px; border-top: 1px solid var(--line); }
        .reseni-nadpis { font-weight: 600; margin-bottom: 6px; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
      `}</style>
    </div>
  );
}
