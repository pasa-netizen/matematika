import { useState } from 'preact/hooks';
import Postup from './Postup';
import TextSMat from './TextSMat';
import { ChybaPr } from '../lib/procenta';
import { ChybaFin, resFin, type ReseniFin, type ZadaniFin } from '../lib/finance';

type Rezim = 'urok' | 'jistina' | 'sazba' | 'doba' | 'dny' | 'slozene' | 'uver' | 'splaceni' | 'inflace' | 'kupniSila' | 'vkladInflace' | 'smena';
type Hodnoty = Record<string, string>;
interface Pole {
  id: string;
  popis: string | ((h: Hodnoty) => string);
  /** pole se ukáže jen při téhle volbě */
  kdyz?: (h: Hodnoty) => boolean;
}
interface Volba {
  id: string;
  popis: string;
  moznosti: [string, string][];
}
interface Nastaveni {
  nazev: string;
  volby?: Volba[];
  pole: Pole[];
  zadani: (h: Hodnoty) => ZadaniFin;
  /** ukázky: popisek a vyplněné hodnoty */
  ukazky: [string, Hodnoty][];
}

/** Celé číslo z políčka (počet let, splátek). */
function cele(s: string, co: string): number {
  const t = (s ?? '').trim();
  if (!/^\d{1,4}$/.test(t)) throw new ChybaFin(`${co} napiš jako celé číslo, třeba 12.`);
  return Number(t);
}
const SAZBA: Pole = { id: 'p', popis: 'Roční úroková sazba (%)' };
const DOBA: Pole = { id: 'doba', popis: 'Doba, např. 6 měsíců, 161 dní, 5 let' };

const REZIMY: Record<Rezim, Nastaveni> = {
  urok: {
    nazev: 'Úrok',
    volby: [
      { id: 'dan', popis: 'daň 15 %', moznosti: [['ne', 'bez daně'], ['ano', 'strhnout']] },
      { id: 'ptam', popis: 'hledám', moznosti: [['urok', 'úrok'], ['celkem', 'jistinu i s úrokem']] },
    ],
    pole: [{ id: 'j', popis: 'Jistina (vklad nebo půjčka)' }, SAZBA, DOBA],
    zadani: (h) => ({ typ: 'urok', j: h.j, p: h.p, doba: h.doba, dan: h.dan === 'ano', ptam: h.ptam as 'urok' | 'celkem' }),
    ukazky: [
      ['12 000 Kč, 13 %, 6 měsíců', { j: '12 000 Kč', p: '13', doba: '6 měsíců', dan: 'ne', ptam: 'urok' }],
      ['20 000 Kč, 14 %, 161 dní', { j: '20 000 Kč', p: '14', doba: '161 dní', dan: 'ne', ptam: 'celkem' }],
      ['300 000 Kč, 3,2 %, 5 let, s daní', { j: '300 000 Kč', p: '3,2', doba: '5 let', dan: 'ano', ptam: 'urok' }],
    ],
  },
  jistina: {
    nazev: 'Jistina',
    volby: [{ id: 'znam', popis: 'znám', moznosti: [['urok', 'úrok'], ['celkem', 'částku i s úrokem']] }],
    pole: [{ id: 'c', popis: (h) => (h.znam === 'celkem' ? 'Celá částka i s úrokem' : 'Úrok') }, SAZBA, DOBA],
    zadani: (h) => ({ typ: 'jistina', p: h.p, doba: h.doba, [h.znam === 'celkem' ? 'celkem' : 'urok']: h.c || '?' }),
    ukazky: [
      ['úrok 2 450 Kč, 7 %, 1 rok', { znam: 'urok', c: '2 450 Kč', p: '7', doba: '1 rok' }],
      ['i s úrokem 445 000 Kč, 15 %, 270 dní', { znam: 'celkem', c: '445 000 Kč', p: '15', doba: '270 dní' }],
    ],
  },
  sazba: {
    nazev: 'Úroková sazba',
    pole: [{ id: 'j', popis: 'Jistina' }, { id: 'u', popis: 'Úrok' }, DOBA],
    zadani: (h) => ({ typ: 'sazba', j: h.j, urok: h.u, doba: h.doba }),
    ukazky: [
      ['úrok 3 750 Kč z 250 000 Kč za 90 dní', { j: '250 000 Kč', u: '3 750 Kč', doba: '90 dní' }],
      ['úrok 7 191 Kč z 84 600 Kč za rok', { j: '84 600 Kč', u: '7 191 Kč', doba: '1 rok' }],
    ],
  },
  doba: {
    nazev: 'Doba',
    volby: [{ id: 'v', popis: 'výsledek', moznosti: [['mesic', 'v měsících'], ['den', 've dnech'], ['rok', 'v letech']] }],
    pole: [{ id: 'j', popis: 'Jistina' }, SAZBA, { id: 'u', popis: 'Úrok' }],
    zadani: (h) => ({ typ: 'doba', j: h.j, p: h.p, urok: h.u, v: h.v as 'mesic' | 'den' | 'rok' }),
    ukazky: [
      ['úrok 780 Kč z 12 000 Kč při 13 %', { v: 'mesic', j: '12 000 Kč', p: '13', u: '780 Kč' }],
      ['úrok 3 750 Kč z 250 000 Kč při 6 %', { v: 'den', j: '250 000 Kč', p: '6', u: '3 750 Kč' }],
    ],
  },
  dny: {
    nazev: 'Počet dní',
    pole: [{ id: 'od', popis: 'Od (den a měsíc)' }, { id: 'do', popis: 'Do (ve stejném roce)' }],
    zadani: (h) => ({ typ: 'dny', od: h.od, do: h.do }),
    ukazky: [
      ['14. 3. až 25. 8.', { od: '14. 3.', do: '25. 8.' }],
      ['15. 1. až 5. 3.', { od: '15. 1.', do: '5. 3.' }],
    ],
  },
  slozene: {
    nazev: 'Složené úročení',
    volby: [{ id: 'ptam', popis: 'hledám', moznosti: [['celkem', 'částku na účtu'], ['urok', 'úrok'], ['rozdil', 'o kolik víc než jednoduše']] }],
    pole: [{ id: 'j', popis: 'Vklad' }, SAZBA, { id: 'n', popis: 'Počet let (2 až 30)' }],
    zadani: (h) => ({ typ: 'slozene', j: h.j, p: h.p, roky: cele(h.n, 'Počet let'), ptam: h.ptam as 'celkem' | 'urok' | 'rozdil' }),
    ukazky: [
      ['12 000 Kč, 5 %, 3 roky', { j: '12 000 Kč', p: '5', n: '3', ptam: 'celkem' }],
      ['100 000 Kč, 4 %, 10 let', { j: '100 000 Kč', p: '4', n: '10', ptam: 'rozdil' }],
    ],
  },
  uver: {
    nazev: 'Přeplatek úvěru',
    volby: [{ id: 'ptam', popis: 'hledám', moznosti: [['preplatek', 'přeplatek v Kč'], ['procenta', 'přeplatek v %'], ['celkem', 'kolik zaplatím celkem']] }],
    pole: [{ id: 'd', popis: 'Půjčená částka' }, { id: 's', popis: 'Měsíční splátka' }, { id: 'n', popis: 'Počet splátek' }, { id: 'f', popis: 'Poplatek na začátku (nepovinné)' }, { id: 'm', popis: 'Poplatek každý měsíc (nepovinné)' }],
    zadani: (h) => ({ typ: 'uver', pujceno: h.d, splatka: h.s, pocet: cele(h.n, 'Počet splátek'), poplatek: h.f, mesicne: h.m, ptam: h.ptam as 'celkem' | 'preplatek' | 'procenta' }),
    ukazky: [
      ['20 000 Kč, 12 × 1 900 Kč, poplatek 500 Kč', { d: '20 000 Kč', s: '1 900 Kč', n: '12', f: '500 Kč', m: '', ptam: 'preplatek' }],
      ['20 000 Kč, 12 × 1 900 Kč a 50 Kč měsíčně', { d: '20 000 Kč', s: '1 900 Kč', n: '12', f: '', m: '50 Kč', ptam: 'procenta' }],
    ],
  },
  splaceni: {
    nazev: 'Splácení po měsících',
    volby: [{ id: 'ptam', popis: 'hledám', moznosti: [['zbyva', 'kolik zbývá'], ['urok', 'úrok v posledním měsíci']] }],
    pole: [{ id: 'd', popis: 'Dluh' }, SAZBA, { id: 's', popis: 'Měsíční splátka' }, { id: 'n', popis: 'Počet měsíců (1 až 12)' }],
    zadani: (h) => ({ typ: 'splaceni', dluh: h.d, p: h.p, splatka: h.s, mesicu: cele(h.n, 'Počet měsíců'), ptam: h.ptam as 'zbyva' | 'urok' }),
    ukazky: [
      ['60 000 Kč, 12 %, splátka 5 600 Kč', { d: '60 000 Kč', p: '12', s: '5 600 Kč', n: '3', ptam: 'zbyva' }],
      ['24 000 Kč, 9 %, splátka 2 180 Kč', { d: '24 000 Kč', p: '9', s: '2 180 Kč', n: '6', ptam: 'zbyva' }],
    ],
  },
  inflace: {
    nazev: 'Růst cen',
    volby: [{ id: 'ptam', popis: 'hledám', moznosti: [['cena', 'novou cenu'], ['procenta', 'celkové zdražení v %']] }],
    pole: [{ id: 'c', popis: 'Cena na začátku' }, { id: 'm', popis: 'Inflace v % (víc let odděl středníkem)' }],
    zadani: (h) => ({ typ: 'inflace', cena: h.c, miry: h.m.split(';').map((x) => x.trim()).filter(Boolean), ptam: h.ptam as 'cena' | 'procenta' }),
    ukazky: [
      ['1 000 Kč, inflace 3 %', { c: '1 000 Kč', m: '3', ptam: 'cena' }],
      ['100 Kč, inflace 15,1 % a 10,7 %', { c: '100 Kč', m: '15,1; 10,7', ptam: 'cena' }],
    ],
  },
  kupniSila: {
    nazev: 'Kupní síla',
    pole: [{ id: 'c', popis: 'Úspory bez úroku' }, { id: 'p', popis: 'Inflace za rok (%)' }],
    zadani: (h) => ({ typ: 'kupniSila', castka: h.c, p: h.p }),
    ukazky: [
      ['10 000 Kč, inflace 2,5 %', { c: '10 000 Kč', p: '2,5' }],
      ['10 000 Kč, inflace 15,1 %', { c: '10 000 Kč', p: '15,1' }],
    ],
  },
  vkladInflace: {
    nazev: 'Vklad proti inflaci',
    volby: [{ id: 'dan', popis: 'daň 15 %', moznosti: [['ano', 'strhnout'], ['ne', 'bez daně']] }],
    pole: [{ id: 'c', popis: 'Vklad' }, SAZBA, { id: 'i', popis: 'Inflace za rok (%)' }],
    zadani: (h) => ({ typ: 'vkladInflace', castka: h.c, p: h.p, inflace: h.i, dan: h.dan === 'ano' }),
    ukazky: [
      ['100 000 Kč, úrok 3 %, inflace 2,5 %', { c: '100 000 Kč', p: '3', i: '2,5', dan: 'ano' }],
      ['50 000 Kč, úrok 2 %, inflace 6 %', { c: '50 000 Kč', p: '2', i: '6', dan: 'ano' }],
    ],
  },
  smena: {
    nazev: 'Směna peněz',
    volby: [{ id: 'smer', popis: 'co dělám', moznosti: [['kupuji', 'kupuji cizí měnu'], ['zaKc', 'měním dané koruny'], ['prodavam', 'měním cizí měnu na Kč']] }],
    pole: [
      { id: 'c', popis: (h) => (h.smer === 'zaKc' ? 'Kolik mám korun' : 'Částka v cizí měně, např. 200 EUR') },
      { id: 'mena', popis: 'Zkratka cizí měny', kdyz: (h) => h.smer === 'zaKc' },
      { id: 'k', popis: (h) => (h.smer === 'prodavam' ? 'Kurz „nákup“ (Kč)' : 'Kurz „prodej“ (Kč)') },
      { id: 'n', popis: 'Množství u kurzu (1 nebo 100)' },
      { id: 'f', popis: 'Poplatek v % (nepovinné)' },
    ],
    zadani: (h) => ({ typ: 'smena', smer: h.smer as 'kupuji' | 'zaKc' | 'prodavam', castka: h.c, mena: h.mena, kurz: h.k, mnozstvi: cele(h.n || '1', 'Množství u kurzu'), poplatek: h.f }),
    ukazky: [
      ['koupit 200 EUR po 25,96 Kč', { smer: 'kupuji', c: '200 EUR', mena: 'EUR', k: '25,96', n: '1', f: '' }],
      ['za 12 000 Kč eura, poplatek 1,5 %', { smer: 'zaKc', c: '12 000 Kč', mena: 'EUR', k: '26,27', n: '1', f: '1,5' }],
      ['prodat 20 000 JPY po 13,26 Kč za 100', { smer: 'prodavam', c: '20 000 JPY', mena: 'JPY', k: '13,26', n: '100', f: '' }],
    ],
  },
};

/** Kalkulačka k tématu 2.48: úročení, úvěr, inflace a směna peněz s postupem. */
export default function KalkulackaFinance() {
  const [rezim, setRezim] = useState<Rezim>('urok');
  const [h, setH] = useState<Hodnoty>(REZIMY.urok.ukazky[0][1]);
  const [vysl, setVysl] = useState<ReseniFin | null>(null);
  const [chyba, setChyba] = useState('');
  const n = REZIMY[rezim];

  function spocitej(rz: Rezim, x: Hodnoty) {
    setVysl(null);
    try {
      setVysl(resFin(REZIMY[rz].zadani(x)).r);
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaFin || e instanceof ChybaPr ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }
  const ukaz = (rz: Rezim, x: Hodnoty) => {
    setH(x);
    spocitej(rz, x);
  };

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>{n.nazev}</h3>
        </div>
      </div>
      <div class="kf-rezimy" role="group" aria-label="Co počítat">
        {(Object.keys(REZIMY) as Rezim[]).map((rz) => (
          <button
            key={rz}
            type="button"
            class="chip kf-chip"
            aria-pressed={rezim === rz}
            onClick={() => {
              setRezim(rz);
              ukaz(rz, REZIMY[rz].ukazky[0][1]);
            }}
          >
            {REZIMY[rz].nazev}
          </button>
        ))}
      </div>
      <form
        class="kf-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej(rezim, h);
        }}
      >
        {n.volby?.map((v) => (
          <div key={v.id} class="kf-volba" role="group" aria-label={v.popis}>
            <span class="kf-stitek">{v.popis}</span>
            {v.moznosti.map(([m, t]) => (
              <button
                key={m}
                type="button"
                class="chip kf-chip"
                aria-pressed={h[v.id] === m}
                onClick={() => {
                  setH({ ...h, [v.id]: m });
                  setVysl(null);
                  setChyba('');
                }}
              >
                {t}
              </button>
            ))}
          </div>
        ))}
        <div class="kf-radek">
          {n.pole
            .filter((p) => !p.kdyz || p.kdyz(h))
            .map((p) => (
              <div key={`${rezim}-${p.id}`} class="kf-pole">
                <label for={`kf-${p.id}`}>{typeof p.popis === 'string' ? p.popis : p.popis(h)}</label>
                <input id={`kf-${p.id}`} class="input" value={h[p.id] ?? ''} onInput={(e) => setH({ ...h, [p.id]: (e.target as HTMLInputElement).value })} autoComplete="off" autoCapitalize="off" spellcheck={false} />
              </div>
            ))}
        </div>
        <button class="btn btn-primary kf-btn" type="submit">
          Spočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        Čísla piš s desetinnou čárkou (3,5). U procent stačí číslo. Měsíc se počítá jako 30 dní a rok jako 360 dní, peníze se zaokrouhlují na haléře.
      </p>
      <div class="kf-ukazky" role="group" aria-label="Ukázkové příklady">
        {n.ukazky.map(([t, x]) => (
          <button key={t} type="button" class="chip kf-chip kf-ukazka" onClick={() => ukaz(rezim, x)}>
            {t}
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
        .kf-rezimy { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
        .kf-form { display: flex; flex-direction: column; gap: 8px; }
        .kf-radek { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px; }
        .kf-pole { flex: 1 1 180px; min-width: 0; }
        .kf-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kf-volba { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
        .kf-stitek { font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-right: 4px; }
        .kf-chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; min-width: 44px; }
        .kf-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .kf-btn { align-self: flex-start; }
        .kf-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .kf-ukazka { max-width: 100%; white-space: normal; text-align: left; }
        .kalk-vysledek { margin-top: 16px; }
        @media (max-width: 640px) { .kf-pole { flex-basis: 100%; } }
      `}</style>
    </div>
  );
}
