import ObrazekZobrazeni from './ObrazekZobrazeni';
import { prectiBod, zapisBodu, type Bod, type ObrazekSit } from '../lib/zobrazeni';

interface Props {
  obrazek: ObrazekSit;
  /** jméno hledaného bodu, např. A' */
  jmeno: string;
  /** vybraný bod jako „x;y“, nebo prázdný text */
  hodnota: string;
  onZmena: (v: string) => void;
  zakazano?: boolean;
  stitek?: string;
}

/**
 * Odpověď kliknutím na bod čtvercové sítě (témata 2.29, 2.30, 2.37). Bez myši jde bod posouvat
 * tlačítky se šipkami. Hodnota je „x;y“ a kontroluje ji zkontrolujBodSite.
 */
export default function VolbaBodu({ obrazek, jmeno, hodnota, onZmena, zakazano, stitek = 'Vyber bod v síti' }: Props) {
  const P = prectiBod(hodnota);
  const posun = (d: Bod) => {
    if (zakazano) return;
    const [x0, y0] = obrazek.od ?? [0, 0];
    // první stisk vybere střed sítě, v soustavě souřadnic počátek
    const z: Bod = P ?? (obrazek.souradnice ? [0, 0] : [Math.round(obrazek.sirka / 2), Math.round(obrazek.vyska / 2)]);
    const q: Bod = [Math.min(x0 + obrazek.sirka, Math.max(x0, z[0] + (P ? d[0] : 0))), Math.min(y0 + obrazek.vyska, Math.max(y0, z[1] + (P ? d[1] : 0)))];
    onZmena(zapisBodu(q));
  };
  const btn = (text: string, label: string, d: Bod) => (
    <button type="button" aria-label={label} disabled={zakazano} onClick={() => posun(d)}>
      {text}
    </button>
  );
  return (
    <div class="volba-bodu" role="group" aria-label={stitek}>
      <ObrazekZobrazeni o={obrazek} klik={{ vybrany: P, jmeno: `${jmeno}?`, onVyber: (q) => onZmena(zapisBodu(q)), zakazano }} />
      <div class="volba-bodu-radek">
        <span class="volba-bodu-stav" aria-live="polite">
          {P ? `Bod ${jmeno} je vybraný.` : `Klikni na bod sítě, kde leží ${jmeno}.`}
        </span>
        <div class="seg" role="group" aria-label="Posunout vybraný bod">
          {btn('←', 'o čtvereček doleva', [-1, 0])}
          {btn('↓', 'o čtvereček dolů', [0, -1])}
          {btn('↑', 'o čtvereček nahoru', [0, 1])}
          {btn('→', 'o čtvereček doprava', [1, 0])}
        </div>
      </div>
    </div>
  );
}
