// Dělitelnost přirozených čísel (téma 2.01): násobky, dělitelé, znaky dělitelnosti,
// prvočísla a rozklad na prvočinitele. Všechno s postupem, jak ho žák píše do sešitu.
//
// Pojmy a pravidla ověřena ze dvou nezávislých zdrojů, které se shodují:
//   - Česká televize, edu.ceskatelevize.cz, pracovní list „Dělitelnost přirozených čísel –
//     základní pojmy, znaky dělitelnosti“ (pro 6. ročník): násobek a dělitel jako přirozená čísla,
//     prvočíslo má právě dva různé dělitele, 1 není prvočíslo, znaky pro 2, 3, 4, 5, 6, 9, 10,
//     rozklad postupným dělením nejmenším prvočíslem a schéma se svislou čarou končící jedničkou;
//   - Wikipedie, hesla Dělitelnost, Prvočíslo, Eratosthenovo síto, Prvočíselný rozklad:
//     stejné znaky a navíc 8 (poslední trojčíslí), 25 (00, 25, 50, 75) a 100 (00); 1 není
//     prvočíslo ani číslo složené; rozklad je jediný až na pořadí činitelů; síto stačí
//     provádět pro prvočísla do odmocniny z největšího čísla.
// Každé pravidlo navíc testy porovnávají s přímým dělením (delitelnost.test.ts).

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export interface ReseniDel extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
}

// ---------------------------------------------------------------------------
// Výpočty bez postupu

/** Všichni dělitelé přirozeného čísla, vzestupně. */
export function delitele(n: number): number[] {
  if (!Number.isInteger(n) || n < 1) return [];
  const male: number[] = [];
  const velke: number[] = [];
  for (let a = 1; a * a <= n; a++) {
    if (n % a === 0) {
      male.push(a);
      if (a !== n / a) velke.unshift(n / a);
    }
  }
  return [...male, ...velke];
}

/** Prvních `pocet` násobků čísla n (začínáme samotným číslem n). */
export function nasobky(n: number, pocet: number): number[] {
  return Array.from({ length: pocet }, (_, i) => n * (i + 1));
}

export function jePrvocislo(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let p = 2; p * p <= n; p++) if (n % p === 0) return false;
  return true;
}

/** Prvočísla menší nebo rovna n. */
export function prvocislaDo(n: number): number[] {
  const out: number[] = [];
  for (let k = 2; k <= n; k++) if (jePrvocislo(k)) out.push(k);
  return out;
}

/** Rozklad na prvočinitele, vzestupně (pro n < 2 prázdný). */
export function rozklad(n: number): number[] {
  const out: number[] = [];
  if (!Number.isInteger(n) || n < 2) return out;
  let m = n;
  for (let p = 2; p * p <= m; p++) {
    while (m % p === 0) {
      out.push(p);
      m /= p;
    }
  }
  if (m > 1) out.push(m);
  return out;
}

export function cifry(n: number): number[] {
  return String(n).split('').map(Number);
}

export function cifernySoucet(n: number): number {
  return cifry(n).reduce((s, c) => s + c, 0);
}

// ---------------------------------------------------------------------------
// Zápis čísel

/** Číslo v LaTeXu; od 10 000 výš s mezerou mezi trojicemi číslic. */
export function cTex(n: number): string {
  const s = String(n);
  return n >= 10000 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,') : s;
}

/** Číslo v textu; od 10 000 výš s pevnou mezerou mezi trojicemi číslic. */
export function cText(n: number): string {
  const s = String(n);
  return n >= 10000 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s;
}

const krat = (cinitele: number[]) => cinitele.map(cTex).join(' \\cdot ');

/** „a = d · q“, případně „a = d · q + z“ (dělení se zbytkem zapsané tak, aby šlo ověřit). */
function deleniTex(a: number, d: number): string {
  const q = Math.floor(a / d);
  const z = a % d;
  return `${cTex(a)} = ${cTex(d)} \\cdot ${cTex(q)}${z ? ` + ${z}` : ''}`;
}

/** Číslo s podtrženými posledními k číslicemi (na ty se díváme). */
function podtrzeni(n: number, k: number): string {
  const s = String(n);
  if (s.length <= k) return `\\underline{${s}}`;
  return `${s.slice(0, -k)}\\underline{${s.slice(-k)}}`;
}

/** Poslední k číslic jako text („08“) a jako číslo (8). */
function konec(n: number, k: number): { text: string; hodnota: number } {
  const s = String(n);
  const t = s.length <= k ? s : s.slice(-k);
  return { text: t, hodnota: Number(t) };
}

const jeDel = (a: number, d: number) => (a % d === 0 ? 'je dělitelné' : 'není dělitelné');
const zaverDel = (n: number, d: number) => `${cTex(n)} \\text{ ${jeDel(n, d)} } ${d}`;

// ---------------------------------------------------------------------------
// Znaky dělitelnosti

export const ZNAKY_DELITELNOSTI = [2, 3, 4, 5, 6, 8, 9, 10, 25, 100] as const;
export type DelitelSeZnakem = (typeof ZNAKY_DELITELNOSTI)[number];

/** Pravidlo slovy (pro výklad, nápovědu a kalkulačku). */
export const ZNAK_TEXT: Record<DelitelSeZnakem, string> = {
  2: 'Číslo je dělitelné 2, když končí sudou číslicí 0, 2, 4, 6 nebo 8.',
  3: 'Číslo je dělitelné 3, když je jeho ciferný součet dělitelný 3.',
  4: 'Číslo je dělitelné 4, když je jeho poslední dvojčíslí dělitelné 4.',
  5: 'Číslo je dělitelné 5, když končí číslicí 0 nebo 5.',
  6: 'Číslo je dělitelné 6, když je dělitelné 2 i 3 zároveň.',
  8: 'Číslo je dělitelné 8, když je jeho poslední trojčíslí dělitelné 8.',
  9: 'Číslo je dělitelné 9, když je jeho ciferný součet dělitelný 9.',
  10: 'Číslo je dělitelné 10, když končí číslicí 0.',
  25: 'Číslo je dělitelné 25, když končí dvojčíslím 00, 25, 50 nebo 75.',
  100: 'Číslo je dělitelné 100, když končí dvojčíslím 00.',
};

export function jeZnak(d: number): d is DelitelSeZnakem {
  return (ZNAKY_DELITELNOSTI as readonly number[]).includes(d);
}

/** Kroky pro jeden znak dělitelnosti (bez závěru). Vrací i to, jestli je n dělitelné d. */
function krokyZnaku(n: number, d: DelitelSeZnakem): Krok[] {
  const ano = n % d === 0;
  const posledni = n % 10;
  switch (d) {
    case 2:
      return [
        {
          popis: `Podíváme se na poslední číslici (na místě jednotek). Je to ${posledni}, a to je číslice ${posledni % 2 === 0 ? 'sudá' : 'lichá'}. Číslo ${cText(n)} proto ${jeDel(n, 2)} 2.`,
          latex: podtrzeni(n, 1),
        },
      ];
    case 5:
      return [
        {
          popis: `Podíváme se na poslední číslici. Je to ${posledni}. ${ano ? 'Číslo končí 0 nebo 5, proto je dělitelné 5.' : 'Číslo nekončí 0 ani 5, proto není dělitelné 5.'}`,
          latex: podtrzeni(n, 1),
        },
      ];
    case 10:
      return [
        {
          popis: `Podíváme se na poslední číslici. Je to ${posledni}. ${ano ? 'Číslo končí nulou, proto je dělitelné 10.' : 'Číslo nekončí nulou, proto není dělitelné 10.'}`,
          latex: podtrzeni(n, 1),
        },
      ];
    case 3:
    case 9: {
      const s = cifernySoucet(n);
      const c = cifry(n);
      return [
        {
          popis: 'Sečteme všechny číslice čísla. Dostaneme ciferný součet.',
          latex: c.length > 1 ? `${c.join(' + ')} = ${s}` : `${s}`,
        },
        {
          popis: `Ciferný součet ${s} ${jeDel(s, d)} ${d}, proto ${s % d === 0 ? 'i' : 'ani'} číslo ${cText(n)} ${jeDel(n, d)} ${d}.`,
          latex: deleniTex(s, d),
        },
      ];
    }
    case 4:
    case 25:
    case 100: {
      const k = konec(n, 2);
      if (d === 4) {
        return [
          {
            popis: `Podíváme se na poslední dvojčíslí: ${k.text}. Zjistíme, jestli je dělitelné 4.`,
            latex: podtrzeni(n, 2),
          },
          {
            popis: `Dvojčíslí ${k.text} ${jeDel(k.hodnota, 4)} 4, proto ${ano ? 'i' : 'ani'} číslo ${cText(n)} ${jeDel(n, 4)} 4.`,
            latex: deleniTex(k.hodnota, 4),
          },
        ];
      }
      const moznosti = d === 25 ? '00, 25, 50 nebo 75' : '00';
      return [
        {
          popis: `Podíváme se na poslední dvojčíslí: ${k.text}. Číslo je dělitelné ${d}, jen když končí ${moznosti}. ${ano ? 'To platí' : 'To neplatí'}, takže číslo ${cText(n)} ${jeDel(n, d)} ${d}.`,
          latex: podtrzeni(n, 2),
        },
      ];
    }
    case 8: {
      const k = konec(n, 3);
      return [
        {
          popis: `Podíváme se na poslední trojčíslí: ${k.text}. Zjistíme, jestli je dělitelné 8.`,
          latex: podtrzeni(n, 3),
        },
        {
          popis: `Trojčíslí ${k.text} ${jeDel(k.hodnota, 8)} 8, proto ${ano ? 'i' : 'ani'} číslo ${cText(n)} ${jeDel(n, 8)} 8.`,
          latex: deleniTex(k.hodnota, 8),
        },
      ];
    }
    case 6: {
      const d2 = n % 2 === 0;
      const kroky: Krok[] = [
        {
          popis: `Číslo je dělitelné 6, jen když je dělitelné 2 i 3. Nejdřív dvojka: poslední číslice ${posledni} je ${d2 ? 'sudá' : 'lichá'}, číslo ${d2 ? 'je' : 'není'} dělitelné 2.`,
          latex: podtrzeni(n, 1),
        },
      ];
      if (!d2) {
        kroky.push({ popis: 'Číslo není dělitelné 2, takže nemůže být dělitelné ani 6. Trojku už zkoušet nemusíme.' });
        return kroky;
      }
      const s = cifernySoucet(n);
      kroky.push({
        popis: `Teď trojka: ciferný součet je ${s}, ten ${jeDel(s, 3)} 3. ${n % 3 === 0 ? 'Číslo je dělitelné 2 i 3, proto je dělitelné 6.' : 'Číslo je dělitelné 2, ale ne 3, proto není dělitelné 6.'}`,
        latex: `${cifry(n).join(' + ')} = ${s}`,
      });
      return kroky;
    }
  }
}

/**
 * Je n dělitelné d? Pro dělitele se znakem dělitelnosti postup podle znaku, jinak dělením.
 * Na konci zkouška: zápis n = d · q (+ zbytek).
 */
export function znakPostup(n: number, d: number): ReseniDel & { ano: boolean } {
  if (!Number.isInteger(n) || n < 1 || !Number.isInteger(d) || d < 1) throw new Error('Zadej přirozená čísla.');
  const ano = n % d === 0;
  const zadaniTex = `${cTex(n)} \\text{ a } ${d}`;
  const kroky: Krok[] = [];
  if (d === 1) {
    kroky.push({ popis: 'Každé přirozené číslo je dělitelné jedničkou.', latex: `${cTex(n)} = 1 \\cdot ${cTex(n)}` });
    return { zadaniTex, kroky, zaverTex: zaverDel(n, d), ano };
  }
  if (jeZnak(d)) {
    kroky.push({ popis: `Použijeme znak dělitelnosti: ${ZNAK_TEXT[d].charAt(0).toLowerCase()}${ZNAK_TEXT[d].slice(1)}` });
    kroky.push(...krokyZnaku(n, d));
    kroky.push({
      popis: ano
        ? `Zkouška: ${cText(n)} : ${d} = ${cText(n / d)}, dělení vyjde beze zbytku.`
        : `Zkouška: při dělení ${cText(n)} : ${d} zůstane zbytek ${n % d}.`,
      latex: deleniTex(n, d),
    });
  } else {
    kroky.push({
      popis: `Pro číslo ${d} si znak dělitelnosti nepamatujeme, proto vydělíme. ${ano ? `${cText(n)} : ${d} = ${cText(n / d)} beze zbytku.` : `Zůstane zbytek ${n % d}.`}`,
      latex: deleniTex(n, d),
    });
  }
  return { zadaniTex, kroky, zaverTex: zaverDel(n, d), ano };
}

// ---------------------------------------------------------------------------
// Násobky a dělitelé

export function nasobkyPostup(n: number, pocet: number): ReseniDel {
  const radky = nasobky(n, pocet).map((m, i) => `${i + 1} \\cdot ${cTex(n)} = ${cTex(m)}`);
  return {
    zadaniTex: `\\text{násobky čísla } ${cTex(n)}`,
    kroky: [
      {
        popis: `Násobky čísla ${cText(n)} dostaneme, když ${cText(n)} násobíme čísly 1, 2, 3, … Každé další je o ${cText(n)} větší než předchozí.`,
        latex: `\\begin{array}{l} ${radky.join(' \\\\ ')} \\end{array}`,
      },
    ],
    zaverTex: `\\text{násobky čísla } ${cTex(n)}\\text{: } ${nasobky(n, pocet).map(cTex).join(', ')}, \\ldots`,
  };
}

/** Je m násobkem čísla n (a tedy n dělitelem čísla m)? Zjistíme dělením. */
export function nasobekPostup(m: number, n: number, otazka: 'nasobek' | 'delitel' = 'nasobek'): ReseniDel & { ano: boolean } {
  if (!Number.isInteger(m) || m < 1 || !Number.isInteger(n) || n < 1) throw new Error('Zadej přirozená čísla.');
  const ano = m % n === 0;
  const q = Math.floor(m / n);
  const kroky: Krok[] = [
    {
      popis: `Číslo ${cText(m)} je násobkem čísla ${cText(n)} (a ${cText(n)} je dělitelem čísla ${cText(m)}), když dělení ${cText(m)} : ${cText(n)} vyjde beze zbytku.`,
      latex: deleniTex(m, n),
    },
  ];
  if (ano) {
    kroky.push({ popis: `${cText(m)} : ${cText(n)} = ${cText(q)} beze zbytku.`, latex: `${cTex(m)} : ${cTex(n)} = ${cTex(q)}` });
  } else {
    kroky.push({
      popis: `Zůstane zbytek ${m % n}. Číslo ${cText(m)} leží mezi dvěma sousedními násobky čísla ${cText(n)}, samo násobkem není.`,
      latex: `${cTex(n)} \\cdot ${cTex(q)} = ${cTex(n * q)} < ${cTex(m)} < ${cTex(n * (q + 1))} = ${cTex(n)} \\cdot ${cTex(q + 1)}`,
    });
  }
  const zaverTex =
    otazka === 'nasobek'
      ? `${cTex(m)} \\text{ ${ano ? 'je' : 'není'} násobkem čísla } ${cTex(n)}`
      : `${cTex(n)} \\text{ ${ano ? 'je' : 'není'} dělitelem čísla } ${cTex(m)}`;
  return { zadaniTex: `${cTex(m)} \\text{ a } ${cTex(n)}`, kroky, zaverTex, ano };
}

/** Všichni dělitelé čísla, hledaní ve dvojicích. */
export function delitelePostup(n: number): ReseniDel {
  if (!Number.isInteger(n) || n < 1) throw new Error('Zadej přirozené číslo.');
  const zadaniTex = `\\text{dělitelé čísla } ${cTex(n)}`;
  const D = delitele(n);
  if (n === 1) {
    return {
      zadaniTex,
      kroky: [{ popis: 'Jednička je dělitelná jen sama sebou.', latex: '1 = 1 \\cdot 1' }],
      zaverTex: `\\text{dělitelé čísla } 1\\text{: } 1`,
    };
  }
  let hranice = 1;
  while ((hranice + 1) * (hranice + 1) <= n) hranice++;
  const pary: string[] = [];
  const nedeli: number[] = [];
  for (let a = 1; a <= hranice; a++) {
    if (n % a === 0) pary.push(`${cTex(n)} = ${a} \\cdot ${cTex(n / a)}`);
    else nedeli.push(a);
  }
  const kroky: Krok[] = [
    {
      popis: `Dělitele hledáme ve dvojicích. Zkoušíme dělit čísly 1, 2, 3, … Když číslo dělí ${cText(n)} beze zbytku, dostaneme hned dva dělitele: číslo, kterým dělíme, a podíl.`,
    },
    {
      popis:
        `Stačí zkoušet čísla do ${hranice}, protože ${hranice + 1} · ${hranice + 1} = ${(hranice + 1) * (hranice + 1)} je už víc než ${cText(n)}. Větší dělitel by měl ve dvojici menší číslo a to už jsme vyzkoušeli. ` +
        (nedeli.length === 0
          ? 'Beze zbytku vyjdou všechna:'
          : nedeli.length === 1
            ? `Číslo ${nedeli[0]} číslo ${cText(n)} beze zbytku nedělí. Beze zbytku vyjde:`
            : nedeli.length <= 12
              ? `Čísla ${seznamSlovy(nedeli)} číslo ${cText(n)} beze zbytku nedělí. Beze zbytku vyjde:`
              : `Beze zbytku vyjde jen tohle, ostatní čísla do ${hranice} dávají zbytek:`),
      latex: `\\begin{array}{l} ${pary.join(' \\\\ ')} \\end{array}`,
    },
    {
      popis: `Z každé dvojice zapíšeme obě čísla a seřadíme je podle velikosti. Číslo ${cText(n)} má ${D.length} ${D.length >= 2 && D.length <= 4 ? 'dělitele' : 'dělitelů'}${D.length === 2 ? ', je to tedy prvočíslo' : ''}.`,
    },
  ];
  return { zadaniTex, kroky, zaverTex: `\\text{dělitelé čísla } ${cTex(n)}\\text{: } ${D.map(cTex).join(', ')}` };
}

/** „2, 3 a 5“ */
function seznamSlovy(c: number[]): string {
  const t = c.map(cText);
  return t.length <= 1 ? t.join('') : `${t.slice(0, -1).join(', ')} a ${t.at(-1)}`;
}

/** Krátké zdůvodnění, proč (ne)je m dělitelné prvočíslem p, pro postup rozkladu a testu prvočísla. */
function proc(m: number, p: number): string {
  const ano = m % p === 0;
  if (p === 2) return `${cText(m)} ${ano ? 'je sudé' : 'je liché'}`;
  if (p === 3) return `ciferný součet ${cifry(m).join(' + ')} = ${cifernySoucet(m)} ${ano ? 'je' : 'není'} dělitelný 3`;
  if (p === 5) return `${cText(m)} ${ano ? 'končí 0 nebo 5' : 'nekončí 0 ani 5'}`;
  return `${cText(m)} : ${p} ${ano ? `= ${cText(m / p)} beze zbytku` : `dá zbytek ${m % p}`}`;
}

// ---------------------------------------------------------------------------
// Prvočíslo, nebo číslo složené?

export function prvocisloPostup(n: number): ReseniDel & { prvocislo: boolean } {
  if (!Number.isInteger(n) || n < 1) throw new Error('Zadej přirozené číslo.');
  const zadaniTex = cTex(n);
  if (n === 1) {
    return {
      zadaniTex,
      kroky: [{ popis: 'Jednička má jen jednoho dělitele, sebe samu. Prvočíslo musí mít dva různé dělitele, proto 1 není prvočíslo. Není ani číslo složené.' }],
      zaverTex: '1 \\text{ není prvočíslo ani číslo složené}',
      prvocislo: false,
    };
  }
  const kroky: Krok[] = [
    {
      popis: `Prvočíslo má právě dva dělitele: 1 a samo sebe. Zkoušíme, jestli ${cText(n)} nemá ještě jiného dělitele. Stačí zkoušet prvočísla 2, 3, 5, 7, … a jen ta, která vynásobená sama sebou nedají víc než ${cText(n)}.`,
    },
  ];
  for (let p = 2; p * p <= n; p++) {
    if (!jePrvocislo(p)) continue;
    if (n % p === 0) {
      kroky.push({ popis: `Dělíme ${p}: ${proc(n, p)}. Našli jsme dělitele ${p}.`, latex: deleniTex(n, p) });
      return {
        zadaniTex,
        kroky: [
          ...kroky,
          { popis: `Číslo ${cText(n)} má kromě 1 a ${cText(n)} ještě dělitele ${p} (a ${cText(n / p)}). Je to číslo složené.` },
        ],
        zaverTex: `${cTex(n)} = ${p} \\cdot ${cTex(n / p)} \\text{, není to prvočíslo}`,
        prvocislo: false,
      };
    }
    kroky.push({ popis: `Dělíme ${p}: ${proc(n, p)}. Číslo ${p} není dělitel.`, latex: deleniTex(n, p) });
  }
  let q = 2;
  for (let p = 2; p * p <= n; p++) if (jePrvocislo(p)) q = p;
  let dalsi = q + 1;
  while (!jePrvocislo(dalsi)) dalsi++;
  kroky.push({
    popis:
      n < 4
        ? n === 2
          ? 'Mezi 1 a 2 žádné jiné číslo není, takže jiného dělitele 2 mít nemůže.'
          : 'Mezi 1 a 3 je jen číslo 2 a to 3 nedělí (3 je liché).'
        : `Další prvočíslo je ${dalsi}, ale ${dalsi} · ${dalsi} = ${dalsi * dalsi} je víc než ${cText(n)}. Dál zkoušet nemusíme: větší dělitel by měl ve dvojici menší číslo a to už jsme vyzkoušeli.`,
    latex: n < 4 ? undefined : `${dalsi} \\cdot ${dalsi} = ${dalsi * dalsi} > ${cTex(n)}`,
  });
  kroky.push({ popis: `Číslo ${cText(n)} má jen dělitele 1 a ${cText(n)}. Je to prvočíslo.` });
  return { zadaniTex, kroky, zaverTex: `${cTex(n)} \\text{ je prvočíslo}`, prvocislo: true };
}

// ---------------------------------------------------------------------------
// Rozklad na prvočinitele

/** Schéma se svislou čarou: vlevo číslo, vpravo prvočíslo, kterým dělíme; končí jedničkou. */
export function texSchema(n: number): string {
  const r = rozklad(n);
  const radky: string[] = [];
  let m = n;
  for (const p of r) {
    radky.push(`${cTex(m)} & ${p}`);
    m /= p;
  }
  radky.push('1 &');
  return `\\begin{array}{r|l} ${radky.join(' \\\\ ')} \\end{array}`;
}

export function rozkladPostup(n: number): ReseniDel {
  if (!Number.isInteger(n) || n < 2) throw new Error('Rozložit jde číslo 2 a větší.');
  const zadaniTex = cTex(n);
  const r = rozklad(n);
  if (r.length === 1) {
    return {
      zadaniTex,
      kroky: [
        { popis: `Číslo ${cText(n)} je prvočíslo, nejde rozložit na součin menších čísel. Jeho rozklad tvoří jen ono samo.` },
      ],
      zaverTex: `${cTex(n)} \\text{ je prvočíslo}`,
    };
  }
  const kroky: Krok[] = [
    {
      popis: `Číslo postupně dělíme nejmenším prvočíslem, kterým to jde (2, 3, 5, 7, …). S podílem děláme totéž, dokud nedostaneme prvočíslo.`,
    },
  ];
  const hotove: number[] = [];
  let m = n;
  for (let i = 0; i < r.length - 1; i++) {
    const p = r[i];
    const vynechane: number[] = [];
    for (let k = i === 0 ? 2 : r[i - 1]; k < p; k++) if (jePrvocislo(k)) vynechane.push(k);
    const q = m / p;
    hotove.push(p);
    const nejde = vynechane.length
      ? `Číslo ${cText(m)} nejde dělit ${vynechane.length === 1 ? 'prvočíslem' : 'prvočísly'} ${seznamSlovy(vynechane)}. `
      : '';
    const posledni = i === r.length - 2;
    kroky.push({
      popis: `${nejde}${cText(m)} je dělitelné ${p} (${proc(m, p)}). ${cText(m)} : ${p} = ${cText(q)}.${posledni ? ` Číslo ${cText(q)} je prvočíslo, rozklad je hotový.` : ''}`,
      latex: `${cTex(n)} = ${krat([...hotove, q])}`,
    });
    m = q;
  }
  kroky.push({
    popis: 'Do sešitu se postup často píše takto: vlevo je číslo, vpravo prvočíslo, kterým dělíme, a pod číslo napíšeme podíl. Končíme jedničkou. Prvočinitele přečteme v pravém sloupci.',
    latex: texSchema(n),
  });
  return { zadaniTex, kroky, zaverTex: `${cTex(n)} = ${krat(r)}` };
}

// ---------------------------------------------------------------------------
// Čtení odpovědí žáka

/** Seznam přirozených čísel oddělených čárkou, středníkem nebo mezerou. Null, když zápis nedává smysl. */
export function prectiSeznam(vstup: string): number[] | null {
  const casti = vstup
    .trim()
    .replace(/\s+(a|i)\s+/g, ' ')
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (!casti.length) return null;
  if (!casti.every((c) => /^\d{1,7}$/.test(c))) return null;
  return casti.map(Number);
}

/** Rozklad zapsaný jako součin: „2 · 2 · 3“, „2*2*3“, „2x2x3“, „2^2 · 3“, i s „12 =“ na začátku. */
export function prectiRozklad(vstup: string): number[] | null {
  const s = vstup
    .trim()
    .replace(/^\d+\s*=\s*/, '')
    .replace(/\s*\^\s*/g, '^')
    .replace(/[·⋅•∙×xX*.]/g, ' ')
    .trim();
  if (!s) return null;
  const out: number[] = [];
  for (const cast of s.split(/\s+/)) {
    const m = cast.match(/^(\d{1,7})(?:\^(\d{1,2}))?$/);
    if (!m) return null;
    const k = m[2] ? Number(m[2]) : 1;
    if (k < 1) return null;
    for (let i = 0; i < k; i++) out.push(Number(m[1]));
  }
  return out;
}
