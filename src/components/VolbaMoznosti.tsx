interface Props {
  moznosti: string[];
  /** index vybrané možnosti jako text („0“, „1“ …), nebo prázdný text */
  hodnota: string;
  onZmena: (v: string) => void;
  zakazano?: boolean;
  stitek?: string;
}

/** Tlačítka s několika možnostmi, např. přímá úměrnost / nepřímá úměrnost / ani jedna (téma 2.46). */
export default function VolbaMoznosti({ moznosti, hodnota, onZmena, zakazano, stitek = 'Vyber odpověď' }: Props) {
  // čtyři možnosti nebo dlouhé slovo („Kvadratická“): na telefonu dva sloupce, aby se tlačítka vešla
  const siroke = moznosti.length >= 4 || moznosti.some((m) => m.split(/\s+/).some((w) => w.length > 10));
  // celé věty (téma 2.40, „čím víc hodin učení, tím víc bodů“): na telefonu pod sebou
  const vety = moznosti.some((m) => m.length > 24);
  return (
    <div class={`seg volba-moznosti${vety ? ' volba-vety' : siroke ? ' volba-ctyri' : ''}`} role="radiogroup" aria-label={stitek}>
      {moznosti.map((m, i) => (
        <button key={i} type="button" role="radio" aria-checked={hodnota === String(i)} aria-pressed={hodnota === String(i)} disabled={zakazano} onClick={() => onZmena(String(i))}>
          {m}
        </button>
      ))}
    </div>
  );
}
