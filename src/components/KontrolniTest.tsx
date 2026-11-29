import { useEffect, useState } from 'preact/hooks';
import Tex from './Tex';
import VstupOdpovedi from './VstupOdpovedi';
import { ZadaniPrikladu, ZobrazReseni } from './Procvicovani';
import { generuj, type Priklad, type Uroven } from '../lib/generator-zlomky';
import { tex, zkontroluj, type Hodnoceni } from '../lib/zlomky';

/** Složení testu: 2× úroveň 1, 3× úroveň 2, 2× výpočet úrovně 3, 1× slovní úloha. */
const SLOZENI: { u: Uroven; slovni?: boolean }[] = [
  { u: 1 },
  { u: 1 },
  { u: 2 },
  { u: 2 },
  { u: 2 },
  { u: 3, slovni: false },
  { u: 3, slovni: false },
  { u: 3, slovni: true },
];

function sestav(zaklad: number): Priklad[] {
  const pouzite = new Set<string>();
  return SLOZENI.map((s, i) => {
    for (let k = 0; ; k++) {
      const p = generuj(s.u, zaklad + i * 7919 + k * 104729, { slovni: s.slovni });
      if (!pouzite.has(p.zadaniTex) || k > 20) {
        pouzite.add(p.zadaniTex);
        return p;
      }
    }
  });
}

function hodnoceniTextem(body: number, max: number) {
  const pomer = body / max;
  if (pomer === 1) return 'Výborně, všechno správně! Sčítání a odčítání zlomků ovládáš.';
  if (pomer >= 0.75) return 'Moc dobře! Podívej se ještě na příklady, které nevyšly.';
  if (pomer >= 0.5) return 'Dobrý základ. Projdi si postup u chybných příkladů a procvič si je.';
  return 'Ještě to chce trénink. Vrať se k výkladu a zkus procvičování na nižší úrovni.';
}

export default function KontrolniTest() {
  const [zaklad, setZaklad] = useState(12345);
  const [odpovedi, setOdpovedi] = useState<string[]>(() => SLOZENI.map(() => ''));
  const [vysledky, setVysledky] = useState<Hodnoceni[] | null>(null);
  const [otevrene, setOtevrene] = useState<number[]>([]);

  useEffect(() => setZaklad(Math.floor(Math.random() * 2 ** 30)), []);
  const priklady = sestav(zaklad);

  function vyhodnot() {
    setVysledky(priklady.map((p, i) => zkontroluj(odpovedi[i], p.vysledek)));
    setOtevrene([]);
  }
  function novy() {
    setZaklad(Math.floor(Math.random() * 2 ** 30));
    setOdpovedi(SLOZENI.map(() => ''));
    setVysledky(null);
    setOtevrene([]);
  }

  const body = vysledky ? vysledky.filter((h) => h.stav === 'spravne').length : 0;
  const vyplneno = odpovedi.filter((o) => o.trim()).length;

  return (
    <div class="card nastroj test">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kontrolní test</div>
          <h3>Ověř si, co umíš (8 příkladů)</h3>
        </div>
      </div>
      <p class="test-uvod">Vyřeš všechny příklady, pak klikni na Vyhodnotit. Výsledky zapiš v základním tvaru.</p>

      <ol class="test-seznam">
        {priklady.map((p, i) => {
          const h = vysledky?.[i];
          return (
            <li key={`${zaklad}-${i}`} class={`test-polozka ${h ? `test-${h.stav === 'spravne' ? 'ok' : 'chyba'}` : ''}`}>
              <div class="test-zadani">
                <ZadaniPrikladu p={p} />
              </div>
              <VstupOdpovedi
                hodnota={odpovedi[i]}
                onZmena={(v) => setOdpovedi(odpovedi.map((o, k) => (k === i ? v : o)))}
                zakazano={!!vysledky}
                stitek={`Odpověď na příklad ${i + 1}`}
                jednotka={p.slovni ? p.jednotka : undefined}
              />
              {h && (
                <div class="test-hodnoceni">
                  {h.stav === 'spravne' ? (
                    <span class="fb fb-spravne">✓ Správně</span>
                  ) : (
                    <>
                      <span class={`fb fb-${h.stav}`}>
                        {h.stav === 'zkratit' ? '! ' + h.zprava : !odpovedi[i].trim() ? '✗ Bez odpovědi' : '✗ Špatně'}
                      </span>
                      <span class="test-spravne">
                        Správně: <Tex t={tex(p.vysledek, { smisene: true })} />
                      </span>
                      <button
                        type="button"
                        class="btn btn-ghost"
                        onClick={() => setOtevrene(otevrene.includes(i) ? otevrene.filter((x) => x !== i) : [...otevrene, i])}
                        aria-expanded={otevrene.includes(i)}
                      >
                        {otevrene.includes(i) ? 'Skrýt postup' : 'Ukázat postup'}
                      </button>
                    </>
                  )}
                </div>
              )}
              {otevrene.includes(i) && <ZobrazReseni p={p} />}
            </li>
          );
        })}
      </ol>

      {!vysledky ? (
        <div class="radek">
          <button type="button" class="btn btn-primary" onClick={vyhodnot}>
            Vyhodnotit test
          </button>
          <span class="test-vyplneno">
            Vyplněno {vyplneno} z {priklady.length}
          </span>
        </div>
      ) : (
        <div class="test-souhrn" role="status">
          <div class="test-body">
            {body} / {priklady.length}
          </div>
          <p>{hodnoceniTextem(body, priklady.length)}</p>
          <button type="button" class="btn btn-primary" onClick={novy}>
            Nový test
          </button>
        </div>
      )}

      <style>{`
        .test-uvod { color: var(--ink-2); }
        .test-seznam { padding-left: 1.4rem; margin: 0 0 16px; display: grid; gap: 4px; }
        .test-polozka { padding: 12px 0 12px 6px; border-bottom: 1px solid var(--line); }
        .test-polozka::marker { font-weight: 700; color: var(--ink-3); }
        .test-zadani .zadani-vypocet { margin: 0 0 8px; text-align: left; }
        .test-zadani .zadani-vypocet .katex-display { text-align: left; margin: 0; }
        .test-zadani .zadani-vypocet .katex-display > .katex { text-align: left; }
        .test-polozka .vstup-odpovedi { max-width: 320px; }
        .test-hodnoceni { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 4px; }
        .test-hodnoceni .fb { display: inline-flex; padding: 6px 12px; }
        .test-spravne { color: var(--ink-2); }
        .test-vyplneno { color: var(--ink-3); }
        .test-souhrn { text-align: center; padding: 16px; border-radius: 12px; background: var(--bg-sunk); }
        .test-body { font-size: 2.5rem; font-weight: 800; color: var(--accent); }
      `}</style>
    </div>
  );
}
