// Jízdní řád jako tabulka (téma 2.17): stanice v řádcích, spoje ve sloupcích, svislá čára = nestaví.

import { textCas, type JizdniRadZadani } from '../lib/cas';

export default function JizdniRad({ j, poznamka = 'ukázkový jízdní řád, smyšlené časy' }: { j: JizdniRadZadani; poznamka?: string }) {
  return (
    <figure class="jizdni-rad">
      <figcaption>
        <strong>{j.nadpis}</strong> <span class="jr-pozn">({poznamka})</span>
      </figcaption>
      <div class="jr-obal">
        <table>
          <thead>
            <tr>
              <th scope="col">Stanice</th>
              {j.spoje.map((s) => (
                <th scope="col" key={s.nazev}>
                  {s.nazev}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {j.stanice.map((st, i) => (
              <tr key={st}>
                <th scope="row">{st}</th>
                {j.spoje.map((s) => {
                  const c = s.casy[i];
                  return c === null ? (
                    <td key={s.nazev} class="jr-nestavi" aria-label="nestaví">
                      |
                    </td>
                  ) : (
                    <td key={s.nazev}>{textCas(c)}</td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p class="jr-legenda">Svislá čára | znamená, že spoj ve stanici nestaví (projíždí).</p>
    </figure>
  );
}
