import { useState } from 'preact/hooks';
import Tex from './Tex';
import SitProcent from './SitProcent';
import ProcentovyPruh from './ProcentovyPruh';
import { delR, kratR, r, texR, texZlomek, textR } from '../lib/mocniny-deseti';
import { texP } from '../lib/procenta';

type Rezim = 'sit' | 'pruh';

const NAZVY: Record<Rezim, string> = {
  sit: 'Stovková síť: procento je setina',
  pruh: 'Procentový pruh: základ, část a počet procent',
};

const ZAKLADY = [80, 200, 350, 1200, 2800];

/**
 * Interaktivní model k tématu 2.47. Stovková síť: celek má 100 políček, každé je 1 %, vybarvená část
 * se zapíše procenty, zlomkem i desetinným číslem (Šteflíčková 2010: „1 % odpovídá setině celku“).
 * Procentový pruh (úsečkový model, Broncová 2026): celý pruh je základ, 100 %, vyznačená část je
 * procentová část; výpočet přes 1 %, i pro víc než 100 %.
 */
export default function ModelProcenta({ vychozi = 'sit' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'sit'} onClick={() => setRezim('sit')}>
            Síť
          </button>
          <button type="button" aria-pressed={rezim === 'pruh'} onClick={() => setRezim('pruh')}>
            Pruh
          </button>
        </div>
      </div>
      {rezim === 'sit' ? <ModelSit /> : <ModelPruh />}
      <style>{`
        .mp-posuvniky { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 480px; margin: 0 auto 8px; }
        .mp-posuvniky label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .mp-posuvniky input[type=range] { width: 100%; min-width: 0; }
        .mp-hodnota { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 4.5em; text-align: right; }
        .mp-radek { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; justify-content: center; margin: 6px 0; }
        .mp-stitek { font-weight: 600; font-size: .9rem; color: var(--ink-2); }
        .mp-chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; min-width: 44px; }
        .mp-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .mp-vypocet { text-align: center; font-size: 1.05rem; margin: 6px 0; overflow-x: auto; overflow-y: hidden; }
        .mp-komentar { margin: 8px 0 0; color: var(--ink-2); }
      `}</style>
    </div>
  );
}

const ZNAME: Record<number, string> = {
  10: 'desetina',
  20: 'pětina',
  25: 'čtvrtina',
  50: 'polovina',
  75: 'tři čtvrtiny',
  100: 'celek',
};

function ModelSit() {
  const [p, setP] = useState(25);
  const h = delR(r(p), r(100));
  const zlomek = p === 0 || p === 100 || h.j === 100n ? '' : ` = ${texZlomek(h)}`;
  return (
    <>
      <div class="mp-posuvniky">
        <label for="mp-p">vybarveno</label>
        <input id="mp-p" type="range" min={0} max={100} value={p} onInput={(e) => setP(Number((e.target as HTMLInputElement).value))} />
        <span class="mp-hodnota">{p} %</span>
      </div>
      <SitProcent s={{ radky: 10, sloupce: 10, vybarveno: p }} />
      <p class="mp-vypocet">
        <Tex t={`${texP(r(p))} = \\frac{${p}}{100}${zlomek} = ${texR(h)}`} />
      </p>
      <p class="mp-komentar">
        Čtverec má 100 stejných políček. Jedno políčko je setina celku, tedy <strong>1 %</strong>. Vybarvených políček je {p}, a tak je vybarveno {p} %{ZNAME[p] ? <>, to je {ZNAME[p]}</> : null}. Celý čtverec je 100 %, číslo 1.
        {p === 0 && ' Když není vybarvené nic, je to 0 %.'}
      </p>
    </>
  );
}

function ModelPruh() {
  const [z, setZ] = useState(350);
  const [p, setP] = useState(20);
  const jedna = delR(r(z), r(100));
  const c = kratR(jedna, r(p));
  return (
    <>
      <div class="mp-radek" role="group" aria-label="Základ">
        <span class="mp-stitek">základ (100 %):</span>
        {ZAKLADY.map((x) => (
          <button key={x} type="button" class="chip mp-chip" aria-pressed={z === x} onClick={() => setZ(x)}>
            {textR(r(x))} Kč
          </button>
        ))}
      </div>
      <div class="mp-posuvniky">
        <label for="mp-pp">počet procent</label>
        <input id="mp-pp" type="range" min={0} max={200} step={5} value={p} onInput={(e) => setP(Number((e.target as HTMLInputElement).value))} />
        <span class="mp-hodnota">{p} %</span>
      </div>
      {p > 0 && <ProcentovyPruh p={{ p, zaklad: `${textR(r(z))} Kč`, cast: `${textR(c)} Kč` }} />}
      <p class="mp-vypocet">
        <Tex t={`1\\,\\% \\text{ z } ${texR(r(z))} = ${texR(r(z))} : 100 = ${texR(jedna)}`} />
      </p>
      <p class="mp-vypocet">
        <Tex t={`${texP(r(p))} \\text{ z } ${texR(r(z))} = ${texR(jedna)} \\cdot ${p} = ${texR(c)}`} />
      </p>
      <p class="mp-komentar">
        {p < 100 && (
          <>
            Procent je méně než 100, a tak je procentová část <strong>menší</strong> než základ. Nejdřív zkus odhadnout, kde na pruhu bude, a pak teprve počítej.
          </>
        )}
        {p === 100 && <>100 % je celý základ: procentová část je stejná jako základ.</>}
        {p > 100 && (
          <>
            Procent je víc než 100, a tak je procentová část <strong>větší</strong> než základ. Pruh pokračuje za základ o {p - 100} %.
          </>
        )}{' '}
        Kolikrát víc procent, tolikrát větší část: procentová část je přímo úměrná počtu procent.
      </p>
    </>
  );
}
