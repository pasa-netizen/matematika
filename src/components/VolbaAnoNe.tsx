interface Props {
  hodnota: string;
  onZmena: (v: 'ano' | 'ne') => void;
  zakazano?: boolean;
  stitek?: string;
}

/** Dvě tlačítka Ano / Ne pro otázky typu „Je číslo dělitelné 3?“. */
export default function VolbaAnoNe({ hodnota, onZmena, zakazano, stitek = 'Vyber odpověď' }: Props) {
  return (
    <div class="seg volba-ano-ne" role="radiogroup" aria-label={stitek}>
      {(['ano', 'ne'] as const).map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={hodnota === v}
          aria-pressed={hodnota === v}
          disabled={zakazano}
          onClick={() => onZmena(v)}
        >
          {v === 'ano' ? 'Ano' : 'Ne'}
        </button>
      ))}
    </div>
  );
}
