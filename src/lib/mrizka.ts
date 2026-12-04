// Písemný výpočet „jako v sešitě“: číslice ve čtverečcích, desetinná čárka na hranici čtverečků.
// Používá se pro písemné násobení a dělení desetinných čísel (téma 2.04), kde KaTeX neumí
// zarovnat číslice do sloupců tak, aby čárka nezabírala vlastní místo.

export interface BunkaM {
  /** jeden znak: číslice, znaménko (·, :, =) nebo mezera */
  z: string;
  /** za znakem je desetinná čárka */
  carka?: boolean;
  /** jen myšlená číslice (nula připsaná k dělenci), kreslí se slabě */
  slabe?: boolean;
  /** zvýrazněná číslice (výsledek) */
  vysl?: boolean;
}

export interface RadekM {
  /** buňky od levého okraje; null = prázdný čtvereček */
  bunky: (BunkaM | null)[];
  /** čára nad řádkem (pod součinem činitelů, před výsledkem) */
  cara?: boolean;
}

export interface Mrizka {
  radky: RadekM[];
  /** popis pro čtečky obrazovky, např. „Písemné násobení 2,14 · 3,9“ */
  popis: string;
}

/** Text („2,14“, „1926“) jako buňky; čárka se připojí k předchozí číslici. */
export function bunkyZTextu(text: string, volby: Omit<BunkaM, 'z' | 'carka'> = {}): BunkaM[] {
  const out: BunkaM[] = [];
  for (const ch of text) {
    if (ch === ',') {
      if (out.length) out[out.length - 1].carka = true;
    } else out.push({ z: ch, ...volby });
  }
  return out;
}

/** Řádek zarovnaný tak, aby poslední buňka byla ve sloupci konec (počítáno od 0). */
export function radekKonci(bunky: BunkaM[], konec: number, cara = false): RadekM {
  const od = konec - bunky.length + 1;
  if (od < 0) throw new Error('Řádek se do mřížky nevejde.');
  return { bunky: [...Array<null>(od).fill(null), ...bunky], cara };
}

/** Text mřížky po řádcích (pro testy a kontrolu): prázdné místo je mezera, čárka se vypíše. */
export function mrizkaText(m: Mrizka): string[] {
  return m.radky.map((r) =>
    r.bunky
      .map((b) => (b ? b.z + (b.carka ? ',' : '') : ' '))
      .join('')
      .replace(/\s+$/, ''),
  );
}
