import { useId } from 'preact/hooks';
import Tex from './Tex';
import { precti, tex } from '../lib/zlomky';

interface Props {
  hodnota: string;
  onZmena: (v: string) => void;
  onOdeslat?: () => void;
  stitek?: string;
  zakazano?: boolean;
  jednotka?: string;
  autoFocus?: boolean;
  placeholder?: string;
}

/** Pole pro zápis zlomku s živým náhledem, jak ho web chápe. */
export default function VstupOdpovedi({ hodnota, onZmena, onOdeslat, stitek = 'Tvoje odpověď', zakazano, jednotka, autoFocus, placeholder = 'např. 5/6 nebo 1 2/3' }: Props) {
  const id = useId();
  const p = hodnota.trim() ? precti(hodnota) : null;
  let nahled = null;
  if (hodnota.trim()) {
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
