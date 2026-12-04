import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import { prectiCislo, prectiZadani, resUlohu, texQ, type ReseniUlohy, type TypUlohy, type ZadaniTextem } from '../lib/zlomky-ulohy';

interface Pole {
  klic: string;
  stitek: string;
  vychozi: string;
}

interface Rezim {
  id: string;
  typ: TypUlohy;
  nazev: string;
  /** příklad otázky, aby žák poznal svůj typ úlohy */
  otazka: string;
  pole: Pole[];
  /** pevné hodnoty zadání (např. směr změny) */
  pevne?: Record<string, unknown>;
}

const REZIMY: Rezim[] = [
  {
    id: 'castZCelku',
    typ: 'castZCelku',
    nazev: 'Část z celku',
    otazka: 'Kolik jsou 3/4 z 48?',
    pole: [
      { klic: 'zlomek', stitek: 'Zlomek', vychozi: '3/4' },
      { klic: 'celek', stitek: 'Celek', vychozi: '48' },
    ],
  },
  {
    id: 'jakaCast',
    typ: 'jakaCast',
    nazev: 'Jaká je to část',
    otazka: 'Jakou částí ze 48 je 16?',
    pole: [
      { klic: 'cast', stitek: 'Část', vychozi: '16' },
      { klic: 'celek', stitek: 'Celek', vychozi: '48' },
    ],
  },
  {
    id: 'zbyvajiciCast',
    typ: 'zbyvajiciCast',
    nazev: 'Jaká část zbývá',
    otazka: 'Snědli 1/4 a 3/8 pizzy. Jaká část zbyla?',
    pole: [{ klic: 'casti', stitek: 'Známé části (oddělené středníkem)', vychozi: '1/4; 3/8' }],
  },
  {
    id: 'zbytek',
    typ: 'zbytek',
    nazev: 'Kolik zbylo',
    otazka: 'Z 210 Kč utratila 4/7. Kolik zbylo?',
    pole: [
      { klic: 'zlomek', stitek: 'Odebraná část', vychozi: '4/7' },
      { klic: 'celek', stitek: 'Celek', vychozi: '210' },
    ],
  },
  {
    id: 'celekZCasti',
    typ: 'celekZCasti',
    nazev: 'Celek z části',
    otazka: '3/4 trasy je 15 km. Jak dlouhá je trasa?',
    pole: [
      { klic: 'zlomek', stitek: 'Zlomek', vychozi: '3/4' },
      { klic: 'cast', stitek: 'Kolik to je', vychozi: '15' },
    ],
  },
  {
    id: 'castZeZbytku',
    typ: 'castZeZbytku',
    nazev: 'Část ze zbytku',
    otazka: 'Z 1750 Kč nejdřív 4/7, pak 1/3 zbytku. Kolik zůstalo?',
    pole: [
      { klic: 'celek', stitek: 'Celek', vychozi: '1750' },
      { klic: 'prvni', stitek: 'Nejdřív (z celku)', vychozi: '4/7' },
      { klic: 'druhy', stitek: 'Potom (ze zbytku)', vychozi: '1/3' },
    ],
  },
  {
    id: 'celekZeZbytku',
    typ: 'celekZeZbytku',
    nazev: 'Celek ze zbytku',
    otazka: 'Zaplatili 1/5 a 1/2 ceny, zbývá 6000 Kč. Kolik stál?',
    pole: [
      { klic: 'casti', stitek: 'Části celku (oddělené středníkem)', vychozi: '1/5; 1/2' },
      { klic: 'zbytek', stitek: 'Kolik zbylo', vychozi: '6000' },
    ],
  },
  {
    id: 'zdrazeni',
    typ: 'zmenaO',
    nazev: 'Zdražení o část',
    otazka: '3000 Kč zdražit o 1/5. Kolik je nová cena?',
    pole: [
      { klic: 'puvodni', stitek: 'Původní cena', vychozi: '3000' },
      { klic: 'zlomek', stitek: 'Zdražení o', vychozi: '1/5' },
    ],
    pevne: { smer: 'zvyseni' },
  },
  {
    id: 'sleva',
    typ: 'zmenaO',
    nazev: 'Sleva o část',
    otazka: '1600 Kč zlevnit o 1/4. Kolik je nová cena?',
    pole: [
      { klic: 'puvodni', stitek: 'Původní cena', vychozi: '1600' },
      { klic: 'zlomek', stitek: 'Sleva o', vychozi: '1/4' },
    ],
    pevne: { smer: 'snizeni' },
  },
  {
    id: 'puvodniZdrazeni',
    typ: 'puvodni',
    nazev: 'Cena před zdražením',
    otazka: 'Po zdražení o 1/5 stojí 3600 Kč. Kolik stál dřív?',
    pole: [
      { klic: 'nova', stitek: 'Cena po zdražení', vychozi: '3600' },
      { klic: 'zlomek', stitek: 'Zdraženo o', vychozi: '1/5' },
    ],
    pevne: { smer: 'zvyseni', ptame: 'puvodni' },
  },
  {
    id: 'puvodniSleva',
    typ: 'puvodni',
    nazev: 'Cena před slevou',
    otazka: 'Po slevě o 1/4 stojí 1200 Kč. Kolik stál dřív?',
    pole: [
      { klic: 'nova', stitek: 'Cena po slevě', vychozi: '1200' },
      { klic: 'zlomek', stitek: 'Sleva o', vychozi: '1/4' },
    ],
    pevne: { smer: 'snizeni', ptame: 'puvodni' },
  },
];

const vychozi = (r: Rezim) => Object.fromEntries(r.pole.map((p) => [p.klic, p.vychozi]));
const rozdelCasti = (s: string) => s.split(/[;]/).map((x) => x.trim()).filter(Boolean);

/** Kalkulačka slovních úloh se zlomky: žák vybere typ úlohy, zadá čísla a uvidí postup. */
export default function KalkulackaUlohy() {
  const [id, setId] = useState(REZIMY[0].id);
  const rezim = REZIMY.find((r) => r.id === id)!;
  const [hodnoty, setHodnoty] = useState<Record<string, string>>(vychozi(REZIMY[0]));
  const [reseni, setReseni] = useState<ReseniUlohy | null>(null);
  const [chyba, setChyba] = useState('');

  function zmenRezim(nove: string) {
    const r = REZIMY.find((x) => x.id === nove)!;
    setId(nove);
    setHodnoty(vychozi(r));
    setReseni(null);
    setChyba('');
  }

  function spocitej() {
    setReseni(null);
    try {
      const z: ZadaniTextem = { typ: rezim.typ, ...rezim.pevne };
      for (const p of rezim.pole) {
        const v = hodnoty[p.klic] ?? '';
        if (!v.trim()) throw new Error(`Vyplň pole „${p.stitek}“.`);
        if (p.klic === 'casti') z.casti = rozdelCasti(v);
        else z[p.klic] = v;
      }
      setReseni(resUlohu(prectiZadani(z)));
      setChyba('');
    } catch (e) {
      setChyba(e instanceof Error ? e.message : String(e));
    }
  }

  const nahled = (klic: string, raw: string) => {
    if (!raw.trim()) return null;
    const casti = klic === 'casti' ? rozdelCasti(raw) : [raw];
    const cisla = casti.map(prectiCislo);
    if (cisla.some((c) => !c)) return <span class="spatny-zapis">?</span>;
    return <Tex t={cisla.map((c) => texQ(c!)).join(';\\ ')} />;
  };

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Slovní úlohy se zlomky</h3>
        </div>
      </div>
      <div class="ku-typ">
        <label for="ku-typ">Typ úlohy</label>
        <select id="ku-typ" class="input" value={id} onChange={(e) => zmenRezim((e.target as HTMLSelectElement).value)}>
          {REZIMY.map((r) => (
            <option key={r.id} value={r.id}>
              {r.nazev}
            </option>
          ))}
        </select>
        <p class="ku-otazka">Například: {rezim.otazka}</p>
      </div>
      <form
        class="ku-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {rezim.pole.map((p) => (
          <div class="ku-pole" key={`${id}-${p.klic}`}>
            <label for={`ku-${p.klic}`}>{p.stitek}</label>
            <input
              id={`ku-${p.klic}`}
              class="input"
              value={hodnoty[p.klic] ?? ''}
              onInput={(e) => setHodnoty({ ...hodnoty, [p.klic]: (e.target as HTMLInputElement).value })}
              autoComplete="off"
            />
            <div class="nahled">{nahled(p.klic, hodnoty[p.klic] ?? '')}</div>
          </div>
        ))}
        <button class="btn btn-primary ku-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        Zlomek piš jako <code>3/4</code>, smíšené číslo jako <code>2 1/2</code> (s mezerou), celé číslo jako <code>48</code>. Jednotky (Kč, km) nepiš.
      </p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          {chyba}
        </div>
      )}
      {reseni && (
        <div class="kalk-vysledek" aria-live="polite">
          <Postup reseni={reseni} />
        </div>
      )}
      <style>{`
        .ku-typ { margin-bottom: 12px; }
        .ku-typ label, .ku-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .ku-typ select { width: 100%; max-width: 360px; }
        .ku-otazka { margin: 6px 0 0; color: var(--ink-3); font-size: .9rem; }
        .ku-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .ku-pole { flex: 1 1 140px; min-width: 0; }
        .ku-btn { margin-top: 28px; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .ku-pole { flex-basis: 100%; }
          .ku-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
