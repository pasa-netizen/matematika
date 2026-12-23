import { useId } from 'preact/hooks';
import Tex from './Tex';
import { precti, tex } from '../lib/zlomky';
import { prectiRozklad, prectiSeznam } from '../lib/delitelnost';
import { prectiCelaCisla } from '../lib/cela-cisla';
import { prectiSeznamQ, texQ } from '../lib/racionalni';
import { nahledVstupu } from '../lib/mocniny-deseti';
import { nahledP } from '../lib/poradi';
import { nahledJ, prectiJednotku } from '../lib/jednotky';
import { nahledC } from '../lib/cas';
import { nahledPom } from '../lib/pomer';
import { prectiHodnoty, texHodnoty } from '../lib/umernost';
import { nahledV } from '../lib/vyrazy';
import { nahledMn } from '../lib/mnohocleny';
import { jeNemaReseni, nahledL } from '../lib/lomene-vyrazy';
import { nahledKoren, nahledVzorec } from '../lib/rovnice';
import { nahledNer } from '../lib/nerovnice';
import { nahledDvojice } from '../lib/soustavy';
import { nahledBod, nahledPredpis } from '../lib/linearni-funkce';
import { nahledNK } from '../lib/neprima-kvadraticka';
import { nahledPst } from '../lib/pravdepodobnost';
import { nahledVypisu } from '../lib/kombinatorika';
import { nahledUhlu } from '../lib/uhly';

interface Props {
  hodnota: string;
  onZmena: (v: string) => void;
  onOdeslat?: () => void;
  stitek?: string;
  zakazano?: boolean;
  jednotka?: string;
  autoFocus?: boolean;
  placeholder?: string;
  /** jak vstup číst: číslo nebo zlomek (výchozí), seznam čísel, nebo rozklad na součin */
  cteni?: 'zlomek' | 'seznam' | 'rozklad' | 'cela' | 'q' | 'md' | 'vyraz' | 'jednotky' | 'cas' | 'doba' | 'pomer' | 'casti' | 'hodnoty' | 'promenna' | 'mnohoclen' | 'lomeny' | 'korenL' | 'koren' | 'vzorec' | 'nerovnice' | 'dvojice' | 'dvojiceS' | 'predpis' | 'bod' | 'predpisNK' | 'vypis' | 'pst' | 'uhel' | 'uhelMin';
  /** u výpisu výsledků (téma 2.43): povolené znaky a počet znaků jednoho výsledku */
  vypis?: { symboly: string[]; k: number };
}

/** Pole pro zápis zlomku s živým náhledem, jak ho web chápe. */
export default function VstupOdpovedi({ hodnota, onZmena, onOdeslat, stitek = 'Tvoje odpověď', zakazano, jednotka, autoFocus, placeholder = 'např. 5/6 nebo 1 2/3', cteni = 'zlomek', vypis }: Props) {
  const id = useId();
  const p = hodnota.trim() && cteni === 'zlomek' ? precti(hodnota) : null;
  let nahled = null;
  if (hodnota.trim() && (cteni === 'pomer' || cteni === 'casti')) {
    const t = nahledPom(hodnota, cteni);
    nahled = t ? (
      <span>
        Čtu: <Tex t={cteni === 'casti' && jednotka ? t.split(';\\; ').map((x) => `${x}\\ \\text{${jednotka}}`).join(';\\; ') : t} />
      </span>
    ) : (
      <span>{cteni === 'pomer' ? 'Zatím nerozumím zápisu… Členy poměru odděl dvojtečkou, třeba 3 : 4.' : 'Zatím nerozumím zápisu… Čísla odděl středníkem, třeba 21; 35.'}</span>
    );
  } else if (hodnota.trim() && (cteni === 'uhel' || cteni === 'uhelMin')) {
    const t = nahledUhlu(hodnota, cteni === 'uhelMin' ? 'minuty' : 'stupne');
    nahled = t ? (
      <span>
        Čtu: <Tex t={t} />
      </span>
    ) : (
      <span>{cteni === 'uhelMin' ? "Zatím nerozumím zápisu… Napiš počet minut, třeba 420." : "Zatím nerozumím zápisu… Piš třeba 37° 25' nebo 37 25 (stupně, mezera, minuty)."}</span>
    );
  } else if (hodnota.trim() && cteni === 'pst') {
    const t = nahledPst(hodnota);
    nahled = t ? (
      <span>
        Čtu: <Tex t={t} />
      </span>
    ) : (
      <span>Zatím nerozumím zápisu… Piš zlomek 3/8, desetinné číslo 0,375 nebo procenta 37,5 %.</span>
    );
  } else if (hodnota.trim() && cteni === 'vypis' && vypis) {
    const t = nahledVypisu(hodnota, vypis.symboly, vypis.k);
    nahled = t ? <span>Čtu: {t}</span> : <span>Zatím nerozumím zápisu… Piš výsledky oddělené čárkou, třeba {vypis.symboly.slice(0, 2).join('')}, {[vypis.symboly[0], vypis.symboly[vypis.symboly.length - 1]].join('')}. Použij jen znaky {vypis.symboly.join(', ')}.</span>;
  } else if (hodnota.trim() && cteni === 'hodnoty') {
    const h = prectiHodnoty(hodnota);
    nahled = h ? (
      <span>
        Čtu: <Tex t={texHodnoty(h).replace(/;\\ /g, ';\\; ')} />
      </span>
    ) : (
      <span>Zatím nerozumím zápisu… Čísla odděl středníkem, třeba 48; 2,5.</span>
    );
  } else if (hodnota.trim() && (cteni === 'cas' || cteni === 'doba')) {
    const h = hodnota.trim();
    const t = nahledC(jednotka && h.endsWith(jednotka) ? h.slice(0, -jednotka.length) : h, cteni);
    nahled = t ? (
      <span>
        Čtu: <Tex t={/\\text/.test(t) || !jednotka ? t : `${t}\\ \\text{${jednotka}}`} />
      </span>
    ) : (
      <span>{cteni === 'cas' ? 'Zatím nerozumím zápisu… Piš hodiny a minuty, třeba 17.25 nebo 7:05.' : 'Zatím nerozumím zápisu… Piš číslo a jednotku, třeba 2 h 35 min.'}</span>
    );
  } else if (hodnota.trim() && cteni === 'jednotky') {
    const t = nahledJ(jednotka && hodnota.trim().endsWith(jednotka) ? hodnota.trim().slice(0, -jednotka.length) : hodnota);
    const jt = jednotka === '%' ? '\\%' : jednotka ? prectiJednotku(jednotka)?.tex ?? `\\text{${jednotka}}` : '';
    nahled = t ? (
      <span>
        Čtu: <Tex t={/\\text/.test(t) || !jt ? t : `${t}\\ ${jt}`} />
      </span>
    ) : (
      <span>Zatím nerozumím zápisu… Napiš číslo, desetinnou čárku piš jako 2,5.</span>
    );
  } else if (hodnota.trim() && cteni === 'mnohoclen') {
    const t = nahledMn(hodnota);
    nahled = t ? (
      <span>
        Čtu: <Tex t={t} />
      </span>
    ) : (
      <span>Zatím nerozumím zápisu… Piš třeba 3x^2 - x + 2, mocninu se stříškou: a^5.</span>
    );
  } else if (hodnota.trim() && cteni === 'lomeny') {
    const t = nahledL(hodnota);
    nahled = t ? (
      <span>
        Čtu: <Tex t={t} />
      </span>
    ) : (
      <span>Zatím nerozumím zápisu… Zlomkovou čáru piš jako /, čitatele i jmenovatele s více členy dej do závorky: (x + 3)/(x - 2).</span>
    );
  } else if (hodnota.trim() && cteni === 'korenL') {
    const t = jeNemaReseni(hodnota) ? '\\text{rovnice nemá řešení}' : nahledKoren(hodnota);
    nahled = t ? (
      <span>
        Čtu: <Tex t={t} />
      </span>
    ) : (
      <span>Zatím nerozumím zápisu… Piš třeba x = 3, x = -2/3, nebo „nemá řešení“.</span>
    );
  } else if (hodnota.trim() && (cteni === 'koren' || cteni === 'vzorec')) {
    const t = cteni === 'koren' ? nahledKoren(hodnota) : nahledVzorec(hodnota);
    nahled = t ? (
      <span>
        Čtu: <Tex t={t} />
      </span>
    ) : (
      <span>{cteni === 'koren' ? 'Zatím nerozumím zápisu… Piš třeba x = 3, x = -2/3 nebo x = 1,5.' : 'Zatím nerozumím zápisu… Piš třeba s/v, (o - 2b)/2 nebo 2S/(a + c).'}</span>
    );
  } else if (hodnota.trim() && cteni === 'nerovnice') {
    const t = nahledNer(hodnota);
    nahled = t ? (
      <span>
        Čtu: <Tex t={t} />
      </span>
    ) : (
      <span>{'Zatím nerozumím zápisu… Piš třeba x < 3, x >= -2 (≥ jako >=) nebo interval (-inf; 3), <2; inf).'}</span>
    );
  } else if (hodnota.trim() && (cteni === 'dvojice' || cteni === 'dvojiceS')) {
    const t = nahledDvojice(hodnota);
    nahled = t ? (
      <span>
        Čtu: <Tex t={cteni === 'dvojiceS' ? t.replace(/^\[x;\\ y\] = \[(.*)\]$/, '$1') : t} />
      </span>
    ) : (
      <span>{cteni === 'dvojice' ? 'Zatím nerozumím zápisu… Piš třeba [2; -3] nebo x = 2, y = -3. Čísla odděl středníkem.' : 'Zatím nerozumím zápisu… Napiš dvě čísla oddělená středníkem, třeba 12; 30.'}</span>
    );
  } else if (hodnota.trim() && cteni === 'predpisNK') {
    const t = nahledNK(hodnota);
    nahled = t ? (
      <span>
        Čtu: <Tex t={t} />
      </span>
    ) : (
      <span>Zatím nerozumím zápisu… Piš třeba y = 12/x, y = 2x^2 - 3 nebo y = x^2/2.</span>
    );
  } else if (hodnota.trim() && (cteni === 'predpis' || cteni === 'bod')) {
    const t = cteni === 'predpis' ? nahledPredpis(hodnota) : nahledBod(hodnota);
    nahled = t ? (
      <span>
        Čtu: <Tex t={t} />
      </span>
    ) : (
      <span>{cteni === 'predpis' ? 'Zatím nerozumím zápisu… Piš třeba y = 2x - 3, y = -x/2 + 1 nebo y = 0,5x.' : 'Zatím nerozumím zápisu… Piš třeba [2; 0]: nejdřív x, pak y, oddělené středníkem.'}</span>
    );
  } else if (hodnota.trim() && cteni === 'promenna') {
    const t = nahledV(hodnota);
    nahled = t ? (
      <span>
        Čtu: <Tex t={t} />
      </span>
    ) : (
      <span>Zatím nerozumím zápisu… Piš třeba 2x - 3, 3(a + 1), x^2 nebo (a + b)/2.</span>
    );
  } else if (hodnota.trim() && cteni === 'vyraz') {
    const t = nahledP(hodnota);
    nahled = t ? (
      <span>
        Čtu: <Tex t={t} />
      </span>
    ) : (
      <span>Zatím nerozumím zápisu… Násobení piš *, dělení :, závorky ( ), [ ] nebo {'{ }'}.</span>
    );
  } else if (hodnota.trim() && cteni === 'md') {
    const t = nahledVstupu(hodnota);
    nahled = t ? (
      <span>
        Čtu: <Tex t={t + (jednotka ? `\\ \\text{${jednotka}}` : '')} />
      </span>
    ) : (
      <span>Zatím nerozumím zápisu… Mocninu piš 2^7, číslo s mocninou deseti 3,1*10^5.</span>
    );
  } else if (hodnota.trim() && cteni === 'q') {
    const cisla = prectiSeznamQ(hodnota);
    nahled = cisla ? (
      <span>
        Čtu: <Tex t={cisla.map(texQ).join(';\\; ')} />
      </span>
    ) : (
      <span>Zatím nerozumím zápisu… Čísla odděl středníkem.</span>
    );
  } else if (hodnota.trim() && cteni !== 'zlomek') {
    const cisla = cteni === 'seznam' ? prectiSeznam(hodnota) : cteni === 'cela' ? prectiCelaCisla(hodnota) : prectiRozklad(hodnota);
    nahled = cisla ? (
      <span>
        Čtu: <Tex t={cisla.join(cteni === 'seznam' ? ',\\; ' : cteni === 'cela' ? ';\\; ' : ' \\cdot ') + (jednotka ? `\\ \\text{${jednotka}}` : '')} />
      </span>
    ) : (
      <span>Zatím nerozumím zápisu…</span>
    );
  } else if (hodnota.trim()) {
    if (p) {
      const t = p.zapis === 'smisene' ? tex(p.hodnota, { smisene: true }) : p.zapis === 'desetinne' ? hodnota.trim() : tex(p.hodnota);
      nahled = (
        <span>
          Čtu: <Tex t={t + (jednotka ? `\\ \\text{${jednotka}}` : '')} />
        </span>
      );
    } else nahled = <span>Zatím nerozumím zápisu…</span>;
  }
  const sJednotkou = (cteni === 'jednotky' || cteni === 'doba') && !!jednotka;
  const pole = (
    <input
      id={id}
      class="input"
      type="text"
      inputMode="text"
      autoComplete="off"
      autoCapitalize="off"
      spellcheck={false}
      placeholder={placeholder}
      value={hodnota}
      disabled={zakazano}
      autoFocus={autoFocus}
      onInput={(e) => onZmena((e.target as HTMLInputElement).value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && onOdeslat) {
          e.preventDefault();
          onOdeslat();
        }
      }}
    />
  );
  return (
    <div class="vstup-odpovedi">
      <label for={id} class="visually-hidden">
        {stitek}
        {sJednotkou ? ` (v ${jednotka})` : ''}
      </label>
      {sJednotkou ? (
        <div class="vstup-s-jednotkou">
          {pole}
          <span class="vstup-jednotka" aria-hidden="true">
            {jednotka}
          </span>
        </div>
      ) : (
        pole
      )}
      {cteni === 'korenL' && !zakazano && (
        <button type="button" class="btn btn-ghost" style="margin-top:.4rem" aria-pressed={jeNemaReseni(hodnota)} onClick={() => onZmena(jeNemaReseni(hodnota) ? '' : 'nemá řešení')}>
          Rovnice nemá řešení
        </button>
      )}
      <div class="nahled" aria-live="polite">
        {nahled}
      </div>
    </div>
  );
}
