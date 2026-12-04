import type { Mrizka } from '../lib/mrizka';

/**
 * Písemný výpočet jako v sešitě: každá číslice ve vlastním čtverečku, desetinná čárka
 * sedí na hranici čtverečků (nezabírá místo), takže řády jsou přesně pod sebou.
 */
export default function PisemnyVypocet({ m }: { m: Mrizka }) {
  const sloupcu = Math.max(...m.radky.map((r) => r.bunky.length));
  return (
    <div class="pisemne-obal">
      <div class="pisemne" role="img" aria-label={m.popis} style={`--pv-sloupcu: ${sloupcu}; grid-template-columns: repeat(${sloupcu}, var(--pv-sirka))`}>
        {m.radky.map((r, i) => {
          // čára vede od první vyplněné buňky do konce řádku
          const prvni = r.bunky.findIndex((b) => b && b.z.trim());
          return Array.from({ length: sloupcu }, (_, j) => {
            const b = r.bunky[j];
            const cls = ['pv-b'];
            if (r.cara && j >= prvni) cls.push('pv-cara');
            if (b?.slabe) cls.push('pv-slabe');
            if (b?.vysl) cls.push('pv-vysl');
            if (b?.carka) cls.push('pv-carka');
            return (
              <span key={`${i}-${j}`} class={cls.join(' ')} aria-hidden="true">
                {b?.z ?? ''}
              </span>
            );
          });
        })}
      </div>
    </div>
  );
}
