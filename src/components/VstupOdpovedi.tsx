import { useId } from 'preact/hooks';
import Tex from './Tex';
import { precti, tex } from '../lib/zlomky';
import { prectiRozklad, prectiSeznam } from '../lib/delitelnost';
import { prectiCelaCisla } from '../lib/cela-cisla';
import { prectiQ, prectiSeznamQ, texQ } from '../lib/racionalni';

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
  cteni?: 'zlomek' | 'seznam' | 'rozklad' | 'cela' | 'racionalni' | 'racionalniSeznam';
}

/** Pole pro zápis zlomku s živým náhledem, jak ho web chápe. */
export default function VstupOdpovedi({ hodnota, onZmena, onOdeslat, stitek = 'Tvoje odpověď', zakazano, jednotka, autoFocus, placeholder = 'např. 5/6 nebo 1 2/3', cteni = 'zlomek' }: Props) {
  const id = useId();
  const p = hodnota.trim() && cteni === 'zlomek' ? precti(hodnota) : null;
  let nahled = null;
  if (hodnota.trim() && (cteni === 'racionalni' || cteni === 'racionalniSeznam')) {
    const cisla = cteni === 'racionalni' ? (prectiQ(hodnota) ? [prectiQ(hodnota)!] : null) : prectiSeznamQ(hodnota);
    nahled = cisla ? (
      <span>
        Čtu: <Tex t={cisla.map(texQ).join(';\\; ') + (jednotka ? `\\ \\text{${jednotka}}` : '')} />
      </span>
    ) : (
      <span>Zatím nerozumím zápisu…</span>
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
  return (
    <div class="vstup-odpovedi">
      <label for={id} class="visually-hidden">
        {stitek}
      </label>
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
      <div class="nahled" aria-live="polite">
        {nahled}
      </div>
    </div>
  );
}
