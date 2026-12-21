import Tex from './Tex';

/** Zápis konstrukce jako očíslovaný seznam (téma 2.33). Chybějící krok (null) se ukáže jako otazník, aktivní krok se zvýrazní. */
export default function ZapisKonstrukce({ z, aktivni, onKrok }: { z: (string | null)[]; aktivni?: number; onKrok?: (i: number) => void }) {
  return (
    <ol class="zapis-konstrukce">
      {z.map((t, i) => {
        const obsah = t === null ? <span class="zk-otaznik">?</span> : <Tex t={t} />;
        return (
          <li key={i} class={aktivni === i ? 'zk-aktivni' : aktivni !== undefined && i > aktivni ? 'zk-dalsi' : undefined} aria-current={aktivni === i ? 'step' : undefined}>
            {onKrok ? (
              <button type="button" onClick={() => onKrok(i)} aria-label={`Ukázat krok ${i + 1}`}>
                {obsah}
              </button>
            ) : (
              obsah
            )}
          </li>
        );
      })}
    </ol>
  );
}
