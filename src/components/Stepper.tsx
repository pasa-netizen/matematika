interface Props {
  hodnota: number;
  min: number;
  max: number;
  onZmena: (v: number) => void;
  popis: string;
  /** jak hodnotu zobrazit (výchozí: číslo) */
  format?: (v: number) => string;
}

/** Číslo s tlačítky − a +. Styl je v global.css (.stepper). */
export default function Stepper({ hodnota, min, max, onZmena, popis, format }: Props) {
  return (
    <div class="stepper" role="group" aria-label={popis}>
      <button type="button" class="btn btn-ghost" disabled={hodnota <= min} onClick={() => onZmena(hodnota - 1)} aria-label={`${popis}: méně`}>
        −
      </button>
      <span class="stepper-hodnota" aria-live="polite">
        {format ? format(hodnota) : hodnota}
      </span>
      <button type="button" class="btn btn-ghost" disabled={hodnota >= max} onClick={() => onZmena(hodnota + 1)} aria-label={`${popis}: více`}>
        +
      </button>
    </div>
  );
}
