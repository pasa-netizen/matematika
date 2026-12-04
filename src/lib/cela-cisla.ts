// Celá čísla (téma 2.10): záporná čísla v běžných situacích, číselná osa, opačné číslo, absolutní
// hodnota, porovnávání a uspořádání, vzdálenost dvou čísel na ose, celá čísla v daném rozmezí.
// Všechno s postupem, jak ho žák píše do sešitu.
//
// Pravidla a příklady ověřeny z pěti zdrojů, které se shodují:
//   - Matematika 7, Celá čísla I (matika-note7.websnadno.cz/cela_cisla/m7_cela_cisla_1.pdf):
//     „číslo nula rozděluje čísla do dvou skupin“, množina celých čísel Z se skládá z přirozených
//     (kladných celých) čísel, záporných celých čísel a nuly; „nemůžeme napsat: - - 5, ale musíme
//     napsat -(- 5)“; porovnávání: „záporné a kladné číslo… kladné je vždy větší … -5 < 5“, „dvě
//     záporné čísla… větší je to, které leží na číselné ose blíže k nule … -5 < -2“; „Absolutní
//     hodnotou celého čísla rozumíme vzdálenost tohoto čísla od nuly“, „Absolutní hodnota nuly je
//     nula“, „Každé dvě opačné čísla mají stejnou absolutní hodnotu“, |-3| = 3,
//     |-3| + |+9| = 3 + 9 = 12, |x| = 5 … x = +5 nebo -5, |x| = 0 … x = 0, „absolutní hodnota se
//     nikdy nerovná zápornému číslu“; úlohy na vzdálenost čísel na ose a „Najděte všechna celá
//     čísla, která vyhovují dané nerovnici: –4 < x < 3“;
//   - Matematik.cz, Rychlý přehled – celá čísla: „Absolutní hodnota vyjadřuje vzdálenost čísla na
//     číselné ose od nuly“, |-9| = 9, |5| = 5, |0| = 0;
//   - G. Stejskalová, Pracovní list Celá čísla, 7. ročník (stejskalovag.websnadno.cz): vyznačit čísla
//     na ose, čísla ve vzdálenosti 2 od -2, čísla mezi -4 a 3, škrtnout nesprávné zápisy
//     (|13| = -13), tabulka opačných čísel x a -x, doplnit znaky <, > mezi celá čísla;
//   - Wikipedie, Absolutní hodnota a Opačné číslo: absolutní hodnota je „vzdálenost obrazu čísla na
//     číselné ose od nuly“, „je vždy číslo nezáporné“, |a| = a pro a ≥ 0 a |a| = −a pro a < 0;
//     opačné číslo k x „se označuje jako −x“, x + (−x) = 0, „nula je jediné číslo, které je samo
//     sobě číslem opačným (−0 = 0)“;
//   - L. Bejčková: Obtíže žáků 7. a 8. ročníku při práci se zápornými čísly (diplomová práce,
//     PedF UK 2015): učebnice zavádějí záporná čísla na teploměru, výtahu, nadmořské výšce a výšce
//     hladiny; „když porovnáváme dvě záporná čísla, menší je to, které má větší absolutní hodnotu“;
//     nejčastější chyby 185 žáků: |−2| zakreslené jako −2, nula označená za kladné číslo (58 žáků)
//     nebo za kladné i záporné (17), obrácená číselná osa (16), chybné měřítko osy (23), absolutní
//     hodnota v uspořádání brána jako záporné číslo (59 žáků).
// Výsledky testy porovnávají s příklady ze zdrojů (cela-cisla.test.ts).

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export type ZnakC = '<' | '=' | '>';

export interface ReseniCela extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
}

// ---------------------------------------------------------------------------
// Zápis čísel

/** Číslo pro běžný text (s typografickým minus). */
export const textC = (n: number) => (n < 0 ? `−${-n}` : String(n));
/** Číslo v LaTeXu. */
export const texC = (n: number) => String(n);
/** Záporné číslo v závorce (za znaménkem operace). */
export const zav = (n: number) => (n < 0 ? `(${n})` : String(n));
/** Absolutní hodnota v LaTeXu; \\lvert sází minus za čárou jako znaménko čísla (|-6| by KaTeX vysázel jako „| − 6|“). */
export const absT = (n: number | string) => `\\lvert ${n} \\rvert`;
/** Matematika do popisu kroku (TextSMat ji vykreslí). */
const $ = (t: string) => `$${t}$`;

const znakCisel = (a: number, b: number): ZnakC => (a < b ? '<' : a > b ? '>' : '=');

/** „1 dílek“, „3 dílky“, „5 dílků“ */
export const dilku = (n: number) => `${n} ${n === 1 ? 'dílek' : n >= 2 && n <= 4 ? 'dílky' : 'dílků'}`;
/** „je 1 dílek“, „jsou 3 dílky“, „je 5 dílků“ */
const jeDilku = (n: number) => `${n >= 2 && n <= 4 ? 'jsou' : 'je'} ${dilku(n)}`;

// ---------------------------------------------------------------------------
// Výrazy: číslo, absolutní hodnota, opačné číslo

export type VyrazC =
  | { typ: 'cislo'; n: number }
  /** |n| */
  | { typ: 'abs'; n: number }
  /** −(n), opačné číslo */
  | { typ: 'opacne'; n: number }
  /** −|n| */
  | { typ: 'minusAbs'; n: number };

export const cislo = (n: number): VyrazC => ({ typ: 'cislo', n });

export function hodnotaV(v: VyrazC): number {
  switch (v.typ) {
    case 'cislo':
      return v.n;
    case 'abs':
      return Math.abs(v.n);
    case 'opacne':
      return v.n === 0 ? 0 : -v.n;
    case 'minusAbs':
      return v.n === 0 ? 0 : -Math.abs(v.n);
  }
}

export function texV(v: VyrazC): string {
  switch (v.typ) {
    case 'cislo':
      return texC(v.n);
    case 'abs':
      return `${absT(v.n)}`;
    case 'opacne':
      return `-(${v.n > 0 ? `+${v.n}` : v.n})`;
    case 'minusAbs':
      return `-${absT(v.n)}`;
  }
}

/** Přečte zápis „-7“, „|-3|“, „-(-4)“, „-|5|“ (i s typografickým minus). */
export function prectiVyraz(s: string): VyrazC | null {
  const t = s.trim().replace(/[−–]/g, '-').replace(/\s+/g, '');
  let m = t.match(/^([-+]?\d+)$/);
  if (m) return { typ: 'cislo', n: Number(m[1]) };
  m = t.match(/^\|([-+]?\d+)\|$/);
  if (m) return { typ: 'abs', n: Number(m[1]) };
  m = t.match(/^-\(([-+]?\d+)\)$/);
  if (m) return { typ: 'opacne', n: Number(m[1]) };
  m = t.match(/^-\|([-+]?\d+)\|$/);
  if (m) return { typ: 'minusAbs', n: Number(m[1]) };
  return null;
}

/** Krok, který spočítá hodnotu výrazu (u čísla null). */
function vypocetVyrazu(v: VyrazC): { popis: string; latex: string } | null {
  const h = hodnotaV(v);
  switch (v.typ) {
    case 'cislo':
      return null;
    case 'abs':
      return {
        popis: `${$(texV(v))} je vzdálenost čísla ${textC(v.n)} od nuly${v.n < 0 ? ' (absolutní hodnota záporného čísla je číslo k němu opačné)' : v.n === 0 ? ' (absolutní hodnota nuly je nula)' : ' (u kladného čísla je to totéž číslo)'}.`,
        latex: `${texV(v)} = ${h}`,
      };
    case 'opacne':
      return {
        popis: `${$(texV(v))} je číslo opačné k ${textC(v.n)}${v.n === 0 ? ': opačné číslo k nule je nula' : v.n < 0 ? ': dvě minus za sebou dají kladné číslo' : ''}.`,
        latex: `${texV(v)} = ${h}`,
      };
    case 'minusAbs':
      return {
        popis: `${$(texV(v))} je číslo opačné k absolutní hodnotě. Nejdřív spočítáme ${$(`${absT(v.n)} = ${Math.abs(v.n)}`)}, pak vezmeme opačné číslo.`,
        latex: `${texV(v)} = -${Math.abs(v.n)}`,
      };
  }
}

// ---------------------------------------------------------------------------
// Záporná čísla v běžných situacích

export type Kontext = 'teplota' | 'hladina' | 'vytah' | 'ucet';

export interface Situace {
  kontext: Kontext;
  n: number;
}

interface PopisKontextu {
  /** slovní popis hodnoty, např. „6 stupňů pod nulou“ */
  slovy: (n: number) => string;
  /** co je nula */
  nula: string;
  /** směr kladných a záporných hodnot */
  smer: string;
  jednotka: string;
  /** jednotka v LaTeXu */
  jednotkaTex: string;
  nazev: string;
}

export const KONTEXTY: Record<Kontext, PopisKontextu> = {
  teplota: {
    slovy: (n) => (n === 0 ? 'přesně nula stupňů' : `${Math.abs(n)} ${stupnu(Math.abs(n))} ${n < 0 ? 'pod nulou' : 'nad nulou'}`),
    nula: 'teplota 0 °C, při které mrzne voda',
    smer: 'Teploty nad nulou jsou kladná čísla, teploty pod nulou záporná.',
    jednotka: '°C',
    jednotkaTex: '\\,^\\circ\\text{C}',
    nazev: 'teplota',
  },
  hladina: {
    slovy: (n) => (n === 0 ? 'přesně na hladině' : `${Math.abs(n)} m ${n < 0 ? 'pod hladinou' : 'nad hladinou'}`),
    nula: 'hladina vody',
    smer: 'Výšky nad hladinou jsou kladná čísla, hloubky pod hladinou záporná.',
    jednotka: 'm',
    jednotkaTex: '\\text{ m}',
    nazev: 'výška',
  },
  vytah: {
    slovy: (n) => (n === 0 ? 'v přízemí' : n < 0 ? `${vVe(-n)} ${-n}. podzemním podlaží` : `${vVe(n)} ${n}. patře`),
    nula: 'přízemí (na tlačítku ve výtahu je 0)',
    smer: 'Patra nad přízemím jsou kladná čísla, podzemní podlaží záporná.',
    jednotka: '',
    jednotkaTex: '',
    nazev: 'tlačítko',
  },
  ucet: {
    slovy: (n) => (n === 0 ? 'nemá na účtu nic a nic nedluží' : n < 0 ? `dluží ${-n} Kč` : `má na účtu ${n} Kč`),
    nula: 'prázdný účet: nic na něm není a nic nedlužíš',
    smer: 'Peníze na účtu jsou kladné číslo, dluh je záporné číslo.',
    jednotka: 'Kč',
    jednotkaTex: '\\text{ Kč}',
    nazev: 'zůstatek',
  },
};

/** předložka v / ve před řadovou číslovkou (ve 2. patře, v 5. patře) */
export const vVe = (n: number) => (n >= 2 && n <= 4 ? 've' : 'v');

function stupnu(n: number) {
  return n === 1 ? 'stupeň' : n >= 2 && n <= 4 ? 'stupně' : 'stupňů';
}

/** Zapíše hodnotu ze slovního popisu celým číslem. */
export function situacePostup(s: Situace): ReseniCela {
  const k = KONTEXTY[s.kontext];
  const kroky: Krok[] = [
    { popis: `Nula je tady ${k.nula}. ${k.smer}` },
    {
      popis:
        s.n === 0
          ? 'Hodnota je přesně v nule.'
          : `„${k.slovy(s.n)}“ je ${s.n < 0 ? 'pod nulou, proto je to záporné číslo se znaménkem minus' : 'nad nulou, proto je to kladné číslo (znaménko plus se nepíše)'}.`,
      latex: `${texC(s.n)}${k.jednotkaTex}`,
    },
  ];
  return { zadaniTex: texC(s.n), kroky, zaverTex: `\\text{${k.nazev}} = ${texC(s.n)}${k.jednotkaTex}` };
}

// ---------------------------------------------------------------------------
// Číselná osa: přečti číslo u bodu

export interface OsaZadani {
  /** hodnota první (levé) čárky */
  od: number;
  /** počet dílků mezi první a poslední čárkou */
  dilku: number;
  /** hodnota jednoho dílku */
  krok: number;
  /** hodnoty, které jsou na ose popsané (vždy 0 a jedna další) */
  popsane: number[];
  /** bod, jehož hodnotu hledáme */
  bod: number;
  /** jméno bodu */
  jmeno?: string;
}

/** Zjistí hodnotu bodu na ose, na které jsou popsané jen nula a jedno další číslo. */
export function osaPostup(o: OsaZadani): ReseniCela {
  const jm = o.jmeno ?? 'A';
  const p = o.popsane.find((x) => x !== 0) ?? o.krok;
  const d = Math.abs(p) / o.krok;
  const kolik = Math.abs(o.bod) / o.krok;
  const kroky: Krok[] = [];
  if (o.krok === 1) {
    kroky.push({ popis: `Od 0 do ${textC(p)} ${jeDilku(d)}, takže jeden dílek je 1.` });
  } else {
    kroky.push({
      popis: `Nejdřív zjistíme, kolik je jeden dílek. Od 0 do ${textC(p)} ${jeDilku(d)}, vzdálenost ${Math.abs(p)} se rozdělí na ${d} stejných částí.`,
      latex: `${Math.abs(p)} : ${d} = ${o.krok}`,
    });
  }
  if (o.bod === 0) {
    kroky.push({ popis: `Bod ${jm} leží přímo na nule.`, latex: `${jm} = 0` });
  } else {
    kroky.push({
      popis: `Bod ${jm} leží ${dilku(kolik)} ${o.bod < 0 ? 'vlevo od nuly, proto je to záporné číslo' : 'vpravo od nuly, proto je to kladné číslo'}.`,
      latex: o.krok === 1 ? `${jm} = ${o.bod}` : `${o.bod < 0 ? '-' : ''}${kolik} \\cdot ${o.krok} = ${o.bod}`,
    });
  }
  return { zadaniTex: jm, kroky, zaverTex: `${jm} = ${texC(o.bod)}` };
}

// ---------------------------------------------------------------------------
// Opačné číslo a absolutní hodnota

export function opacnePostup(n: number): ReseniCela {
  const a = Math.abs(n);
  const zadaniTex = texV({ typ: 'opacne', n });
  const kroky: Krok[] = [];
  if (n === 0) {
    kroky.push({ popis: 'Nula leží přímo na nule, na žádnou stranu se neposune. Opačné číslo k nule je zase nula.', latex: '-0 = 0' });
    return { zadaniTex, kroky, zaverTex: '-0 = 0' };
  }
  kroky.push({
    popis: `Opačné číslo leží na číselné ose ve stejné vzdálenosti od nuly, ale na druhé straně. Číslo ${textC(n)} je od nuly vzdálené ${a}.`,
    latex: `${absT(n)} = ${a}`,
  });
  kroky.push({
    popis:
      n < 0
        ? `Číslo ${textC(n)} leží vlevo od nuly, opačné číslo leží ${dilku(a)} vpravo: je to ${a}. Mínus před mínusem dá kladné číslo.`
        : `Číslo ${n} leží vpravo od nuly, opačné číslo leží ${dilku(a)} vlevo: je to ${textC(-n)}. Změní se jen znaménko.`,
    latex: `${zadaniTex} = ${-n}`,
  });
  return { zadaniTex, kroky, zaverTex: `${zadaniTex} = ${-n}` };
}

export function absPostup(n: number): ReseniCela {
  const a = Math.abs(n);
  const zadaniTex = `${absT(n)}`;
  const kroky: Krok[] = [
    {
      popis:
        n === 0
          ? 'Absolutní hodnota je vzdálenost čísla od nuly na číselné ose. Nula je od nuly vzdálená 0.'
          : `Absolutní hodnota je vzdálenost čísla od nuly na číselné ose. Číslo ${textC(n)} leží ${dilku(a)} ${n < 0 ? 'vlevo' : 'vpravo'} od nuly.`,
    },
    {
      popis:
        n < 0
          ? 'Vzdálenost nemůže být záporná. Absolutní hodnota záporného čísla je číslo k němu opačné: minus prostě zahodíme.'
          : n === 0
            ? 'Absolutní hodnota nuly je nula.'
            : 'Absolutní hodnota kladného čísla je totéž číslo.',
      latex: `${absT(n)} = ${a}`,
    },
  ];
  return { zadaniTex, kroky, zaverTex: `${absT(n)} = ${a}` };
}

/** Výpočet s absolutními hodnotami, např. |−11| + |8| nebo 5 · |−7|. Člen může být i přirozené číslo. */
export interface ClenAbs {
  n: number;
  /** v absolutní hodnotě? */
  abs: boolean;
}
export type OpAbs = '+' | '-' | '·';

export function absVyrazPostup(a: ClenAbs, op: OpAbs, b: ClenAbs): ReseniCela & { vysl: number } {
  const t = (c: ClenAbs) => (c.abs ? `${absT(c.n)}` : zav(c.n));
  const h = (c: ClenAbs) => (c.abs ? Math.abs(c.n) : c.n);
  const opTex = op === '·' ? '\\cdot' : op;
  const zadaniTex = `${t(a)} ${opTex} ${t(b)}`;
  const x = h(a);
  const y = h(b);
  const v = op === '+' ? x + y : op === '-' ? x - y : x * y;
  const abs = [a, b].filter((c) => c.abs);
  const kroky: Krok[] = [
    {
      popis: 'Nejdřív spočítáme absolutní hodnoty: každá je vzdálenost čísla od nuly, takže nikdy nevyjde záporná.',
      latex: abs.map((c) => `${absT(c.n)} = ${Math.abs(c.n)}`).join(' \\qquad '),
    },
    { popis: `Teď ${op === '+' ? 'sečteme' : op === '-' ? 'odečteme' : 'vynásobíme'} obyčejná čísla.`, latex: `${zadaniTex} = ${x} ${opTex} ${zav(y)} = ${v}` },
  ];
  return { zadaniTex, kroky, vysl: v, zaverTex: `${zadaniTex} = ${v}` };
}

// ---------------------------------------------------------------------------
// Porovnávání

/** Krok s pravidlem pro porovnání dvou celých čísel. */
function pravidloPorovnani(x: number, y: number): Krok[] {
  const z = znakCisel(x, y);
  if (z === '=') return [{ popis: 'Obě strany mají stejnou hodnotu.', latex: `${x} = ${y}` }];
  if (x === 0 || y === 0) {
    const jine = x === 0 ? y : x;
    return [
      {
        popis: `Nula je větší než každé záporné číslo a menší než každé kladné číslo. Číslo ${textC(jine)} je ${jine < 0 ? 'záporné, leží vlevo od nuly' : 'kladné, leží vpravo od nuly'}.`,
        latex: `${x} ${z} ${y}`,
      },
    ];
  }
  if ((x < 0) !== (y < 0)) {
    return [
      {
        popis: `Jedno číslo je kladné a druhé záporné. Každé kladné číslo je větší než každé záporné: kladné leží na ose vpravo od nuly, záporné vlevo.`,
        latex: `${x} ${z} ${y}`,
      },
    ];
  }
  if (x > 0) {
    return [{ popis: 'Obě čísla jsou kladná, porovnáme je jako přirozená čísla. Větší leží na ose víc vpravo.', latex: `${x} ${z} ${y}` }];
  }
  const blizsi = Math.abs(x) < Math.abs(y) ? x : y;
  const dal = blizsi === x ? y : x;
  return [
    {
      popis: `Obě čísla jsou záporná. Větší je to, které leží blíž nule, tedy to s menší absolutní hodnotou. Číslo ${textC(blizsi)} je blíž nule než ${textC(dal)}.`,
      latex: `${absT(blizsi)} = ${Math.abs(blizsi)} < ${Math.abs(dal)} = ${absT(dal)}`,
    },
    { popis: `Proto je ${textC(blizsi)} větší než ${textC(dal)}. Na ose leží víc vpravo.`, latex: `${x} ${z} ${y}` },
  ];
}

export function porovnejPostup(a: VyrazC, b: VyrazC): ReseniCela & { znak: ZnakC } {
  const x = hodnotaV(a);
  const y = hodnotaV(b);
  const znak = znakCisel(x, y);
  const zadaniTex = `${texV(a)} \\;?\\; ${texV(b)}`;
  const kroky: Krok[] = [];
  for (const v of [a, b]) {
    const k = vypocetVyrazu(v);
    if (k) kroky.push(k);
  }
  kroky.push(...pravidloPorovnani(x, y));
  return { zadaniTex, kroky, znak, zaverTex: `${texV(a)} ${znak} ${texV(b)}` };
}

/** Seřadí čísla (i výrazy s absolutní hodnotou a opačným číslem) vzestupně nebo sestupně. */
export function usporadejPostup(cisla: VyrazC[], smer: 'vzestupne' | 'sestupne' = 'vzestupne'): ReseniCela & { poradi: number[] } {
  const kroky: Krok[] = [];
  const vyrazy = cisla.filter((v) => v.typ !== 'cislo');
  if (vyrazy.length) {
    const abs = vyrazy.some((v) => v.typ === 'abs' || v.typ === 'minusAbs');
    const op = vyrazy.some((v) => v.typ === 'opacne' || v.typ === 'minusAbs');
    kroky.push({
      popis: `Nejdřív spočítáme hodnoty výrazů ${abs && op ? 's absolutní hodnotou a opačným číslem' : abs ? 's absolutní hodnotou' : 's opačným číslem'}.`,
      latex: vyrazy.map((v) => `${texV(v)} = ${hodnotaV(v)}`).join(' \\qquad '),
    });
  }
  const s = cisla.map((v) => ({ v, h: hodnotaV(v) })).sort((p, q) => p.h - q.h);
  const zap = s.filter((p) => p.h < 0);
  const kl = s.filter((p) => p.h > 0);
  const nula = s.some((p) => p.h === 0);
  const retez = (pole: typeof s, tex = false) =>
    pole.map((p, i) => (i === 0 ? '' : pole[i - 1].h === p.h ? ' = ' : ' < ') + (tex ? texV(p.v) : texC(p.h))).join('');
  kroky.push({
    popis: `Rozdělíme čísla na záporná${nula ? ', nulu' : ''} a kladná. Záporná jsou nejmenší, ${nula ? 'pak je nula, ' : ''}kladná jsou největší.`,
  });
  if (zap.length > 1) {
    kroky.push({
      popis: 'Záporná čísla seřadíme: čím dál od nuly (čím větší absolutní hodnota), tím menší číslo.',
      latex: retez(zap),
    });
  }
  if (kl.length > 1) kroky.push({ popis: 'Kladná čísla seřadíme jako přirozená čísla.', latex: retez(kl) });
  const vzest = retez(s, true);
  const ses = [...s]
    .reverse()
    .map((p, i, pole) => (i === 0 ? '' : pole[i - 1].h === p.h ? ' = ' : ' > ') + texV(p.v))
    .join('');
  kroky.push({
    popis: smer === 'vzestupne' ? 'Všechno spojíme od nejmenšího po největší.' : 'Seřadíme od nejmenšího a pak zápis otočíme: od největšího po nejmenší.',
    latex: smer === 'vzestupne' ? vzest : `${vzest} \\qquad ${ses}`,
  });
  const poradi = s.map((p) => p.h);
  if (smer === 'sestupne') poradi.reverse();
  return {
    zadaniTex: cisla.map(texV).join(';\\; '),
    kroky,
    poradi,
    zaverTex: smer === 'vzestupne' ? vzest : ses,
  };
}

// ---------------------------------------------------------------------------
// Vzdálenost dvou čísel na ose

export function vzdalenost(a: number, b: number) {
  return Math.abs(a - b);
}

/** Vzdálenost dvou čísel na ose po částech přes nulu (bez odčítání záporných čísel). */
export function vzdalenostPostup(a: number, b: number): ReseniCela & { vysl: number } {
  const d = vzdalenost(a, b);
  const zadaniTex = `${texC(a)} \\text{ a } ${texC(b)}`;
  const kroky: Krok[] = [];
  const [m, v] = a <= b ? [a, b] : [b, a];
  if (a === b) {
    kroky.push({ popis: 'Obě čísla jsou stejná, leží ve stejném bodě. Vzdálenost je 0.' });
  } else if (m === 0 || v === 0) {
    const jine = m === 0 ? v : m;
    kroky.push({
      popis: `Jedno z čísel je nula. Vzdálenost je tedy vzdálenost čísla ${textC(jine)} od nuly, jeho absolutní hodnota.`,
      latex: `${absT(jine)} = ${d}`,
    });
  } else if (m < 0 && v > 0) {
    kroky.push({
      popis: `Čísla leží na opačných stranách od nuly. Cestu rozdělíme na dvě části: od ${textC(m)} k nule je to ${Math.abs(m)}, od nuly k ${v} je to ${v}. Obě části sečteme.`,
      latex: `${absT(m)} + ${absT(v)} = ${Math.abs(m)} + ${v} = ${d}`,
    });
  } else {
    const dal = Math.abs(m) > Math.abs(v) ? m : v;
    const bliz = dal === m ? v : m;
    kroky.push({
      popis: `Obě čísla leží na stejné straně od nuly (${m < 0 ? 'vlevo' : 'vpravo'}). Číslo ${textC(dal)} je od nuly vzdálené ${Math.abs(dal)}, číslo ${textC(bliz)} jen ${Math.abs(bliz)}. Vzdálenost je rozdíl.`,
      latex: `${absT(dal)} - ${absT(bliz)} = ${Math.abs(dal)} - ${Math.abs(bliz)} = ${d}`,
    });
  }
  if (a !== b) kroky.push({ popis: `Kontrola na ose: od ${textC(m)} do ${textC(v)} napočítáš ${dilku(d)} po jedné.` });
  return { zadaniTex, kroky, vysl: d, zaverTex: `\\text{vzdálenost} = ${d}` };
}

/** Čísla, která mají od čísla a vzdálenost d (vlevo a vpravo). */
export function vzdalenaOdPostup(a: number, d: number): ReseniCela & { cisla: number[] } {
  const cisla = [a - d, a + d];
  const kroky: Krok[] = [
    {
      popis: `Od čísla ${textC(a)} odpočítáme ${dilku(d)} doleva a ${dilku(d)} doprava. Vyjdou dvě čísla.`,
      latex: `${texC(a - d)} \\quad \\leftarrow \\quad ${texC(a)} \\quad \\rightarrow \\quad ${texC(a + d)}`,
    },
  ];
  return { zadaniTex: texC(a), kroky, cisla, zaverTex: `${texC(a - d)} \\text{ a } ${texC(a + d)}` };
}

// ---------------------------------------------------------------------------
// Celá čísla v rozmezí a absolutní hodnota v rovnici

/** Všechna celá čísla x, pro která a < x < b (krajní čísla nepatří). */
export function mezi(a: number, b: number): number[] {
  const out: number[] = [];
  for (let x = a + 1; x < b; x++) out.push(x);
  return out;
}

const seznamTex = (c: number[]) => c.map(texC).join(';\\; ');

export function meziPostup(a: number, b: number): ReseniCela & { cisla: number[] } {
  const cisla = mezi(a, b);
  const zadaniTex = `${texC(a)} < x < ${texC(b)}`;
  const kroky: Krok[] = [];
  if (a >= b) {
    kroky.push({
      popis: `Číslo x by muselo být větší než ${textC(a)} a zároveň menší než ${textC(b)}. Jenže ${textC(a)} ${a === b ? 'se rovná' : 'je větší než'} ${textC(b)}, takové číslo neexistuje.`,
      latex: `${texC(a)} ${a === b ? '=' : '>'} ${texC(b)}`,
    });
    return { zadaniTex, kroky, cisla, zaverTex: '\\text{žádné celé číslo}' };
  }
  kroky.push({
    popis: `Hledáme celá čísla, která leží na ose vpravo od ${textC(a)} a vlevo od ${textC(b)}. Krajní čísla ${textC(a)} a ${textC(b)} do výsledku nepatří, protože nerovnosti jsou ostré (znak <, ne ≤).`,
  });
  kroky.push({
    popis: `Postupujeme od ${textC(a + 1)} po jedné doprava až k ${textC(b - 1)}. ${cisla.length === 1 ? 'Vyjde jediné číslo.' : `Vyjde ${cisla.length} ${cisla.length <= 4 ? 'čísla' : 'čísel'}.`}`,
    latex: `${texC(a)} < ${cisla.map(texC).join(' < ')} < ${texC(b)}`,
  });
  return { zadaniTex, kroky, cisla, zaverTex: `x \\in \\{${seznamTex(cisla)}\\}` };
}

/** |x| = k: čísla, která mají od nuly vzdálenost k. */
export function sAbsPostup(k: number): ReseniCela & { cisla: number[] } {
  const zadaniTex = `${absT('x')} = ${k}`;
  if (k < 0) {
    return {
      zadaniTex,
      kroky: [{ popis: 'Absolutní hodnota je vzdálenost od nuly, a ta nikdy není záporná. Žádné číslo nevyhovuje.' }],
      cisla: [],
      zaverTex: '\\text{žádné číslo}',
    };
  }
  if (k === 0) {
    return {
      zadaniTex,
      kroky: [{ popis: 'Vzdálenost 0 od nuly má jen sama nula. Druhé řešení není.', latex: `${absT(0)} = 0` }],
      cisla: [0],
      zaverTex: 'x = 0',
    };
  }
  return {
    zadaniTex,
    kroky: [
      { popis: `Hledáme čísla, která jsou od nuly vzdálená ${k}. Jedno leží ${dilku(k)} vpravo od nuly, druhé ${dilku(k)} vlevo. Jsou to dvě opačná čísla.` },
      { popis: 'Zkouška: obě mají absolutní hodnotu ' + k + '.', latex: `${absT(k)} = ${k} \\qquad ${absT(-k)} = ${k}` },
    ],
    cisla: [k, -k],
    zaverTex: `x = ${k} \\text{ nebo } x = ${-k}`,
  };
}

/** |x| < k (nebo ≤ k): celá čísla, která jsou od nuly blíž než k. */
export function absMensiPostup(k: number, vcetne = false): ReseniCela & { cisla: number[] } {
  const hr = vcetne ? k : k - 1;
  const cisla = hr < 0 ? [] : mezi(-hr - 1, hr + 1);
  const zadaniTex = `${absT('x')} ${vcetne ? '\\le' : '<'} ${k}`;
  const kroky: Krok[] = [
    {
      popis: `Absolutní hodnota je vzdálenost od nuly. Hledáme celá čísla, která jsou od nuly vzdálená ${vcetne ? `nejvýš ${k}` : `méně než ${k}`}: na ose leží mezi ${textC(-k)} a ${k}${vcetne ? ' včetně krajních čísel' : ', krajní čísla už ne (jejich vzdálenost je přesně ' + k + ')'}.`,
    },
    {
      popis: `Patří sem nula a dvojice opačných čísel až do vzdálenosti ${hr}. ${cisla.length === 1 ? 'Je to jediné číslo.' : `Je to ${cisla.length} ${cisla.length <= 4 ? 'čísla' : 'čísel'}.`}`,
      latex: cisla.map(texC).join(' < '),
    },
  ];
  return { zadaniTex, kroky, cisla, zaverTex: `x \\in \\{${seznamTex(cisla)}\\}` };
}

// ---------------------------------------------------------------------------
// Čtení odpovědi: seznam celých čísel

/**
 * Přečte seznam celých čísel oddělených čárkou, středníkem, mezerou nebo znakem <, >
 * („-3, -1, 0“, „−3; −1; 0“, „-3 < -1 < 0“). Vrací null, když zápisu nerozumí.
 */
export function prectiCelaCisla(vstup: string): number[] | null {
  const s = vstup
    .trim()
    .replace(/[−–]/g, '-')
    .replace(/-\s+(?=\d)/g, '-')
    .replace(/\+\s*(?=\d)/g, '')
    .replace(/\s+(a|i|nebo)\s+/g, ' ');
  if (!s) return null;
  const casti = s.split(/[\s,;<>]+/).filter(Boolean);
  if (!casti.length || !casti.every((c) => /^-?\d{1,7}$/.test(c))) return null;
  return casti.map(Number).map((x) => (Object.is(x, -0) ? 0 : x));
}

/** Text seznamu pro žáka: „−3; −1; 0“. */
export const textSeznam = (c: number[]) => c.map(textC).join('; ');
export { seznamTex };

// ---------------------------------------------------------------------------
// Řešený příklad ve výkladu (ResenyPriklad): zadání v MDX

export type ZadaniCela =
  | { typ: 'situace'; kontext: Kontext; n: number }
  | ({ typ: 'osa' } & OsaZadani)
  | { typ: 'opacne'; n: number }
  | { typ: 'abs'; n: number }
  /** např. „|-11| + |8|“, „5 · |-7|“ */
  | { typ: 'absVyraz'; vyraz: string }
  /** strany jako „-7“, „|-3|“, „-(-4)“, „-|5|“ */
  | { typ: 'porovnej'; a: string; b: string }
  | { typ: 'usporadej'; cisla: string[]; smer?: 'vzestupne' | 'sestupne' }
  | { typ: 'vzdalenost'; a: number; b: number }
  | { typ: 'vzdalenaOd'; a: number; d: number }
  | { typ: 'mezi'; a: number; b: number }
  | { typ: 'sAbs'; k: number }
  | { typ: 'absMensi'; k: number; vcetne?: boolean };

/** Přečte výpočet s absolutními hodnotami „|-11| + |8|“. */
export function prectiAbsVyraz(s: string): { a: ClenAbs; op: OpAbs; b: ClenAbs } | null {
  const t = s.replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/[*⋅]/g, '·').replace(/\\cdot/g, '·');
  const m = t.match(/^(\|[-+]?\d+\||\d+)([+\-·])(\|[-+]?\d+\||\d+)$/);
  if (!m) return null;
  const clen = (x: string): ClenAbs => (x.startsWith('|') ? { n: Number(x.slice(1, -1)), abs: true } : { n: Number(x), abs: false });
  return { a: clen(m[1]), op: m[2] as OpAbs, b: clen(m[3]) };
}

/** Postup a titulek (střídá se text a LaTeX, liché položky jsou LaTeX). */
export function resCela(z: ZadaniCela): { r: ReseniCela; titulek: string[]; osa?: OsaZadani } {
  const vyraz = (s: string) => {
    const v = prectiVyraz(s);
    if (!v) throw new Error(`Nerozumím zápisu „${s}“. Piš celé číslo (-7), absolutní hodnotu (|-3|) nebo opačné číslo (-(-4)).`);
    return v;
  };
  switch (z.typ) {
    case 'situace': {
      const r = situacePostup(z);
      return { r, titulek: [`${KONTEXTY[z.kontext].slovy(z.n)}`] };
    }
    case 'osa': {
      const { typ: _t, ...o } = z;
      return { r: osaPostup(o), titulek: [`jaké číslo patří k bodu ${o.jmeno ?? 'A'}?`], osa: o };
    }
    case 'opacne': {
      const r = opacnePostup(z.n);
      return { r, titulek: ['opačné číslo k ', texC(z.n)] };
    }
    case 'abs': {
      const r = absPostup(z.n);
      return { r, titulek: ['', r.zadaniTex] };
    }
    case 'absVyraz': {
      const p = prectiAbsVyraz(z.vyraz);
      if (!p) throw new Error(`Nerozumím výpočtu „${z.vyraz}“.`);
      const r = absVyrazPostup(p.a, p.op, p.b);
      return { r, titulek: ['', r.zadaniTex] };
    }
    case 'porovnej': {
      const r = porovnejPostup(vyraz(z.a), vyraz(z.b));
      return { r, titulek: ['porovnej ', r.zadaniTex.replace('?', '\\square')] };
    }
    case 'usporadej': {
      const smer = z.smer ?? 'vzestupne';
      const r = usporadejPostup(z.cisla.map(vyraz), smer);
      return { r, titulek: [`seřaď ${smer === 'vzestupne' ? 'od nejmenšího' : 'od největšího'} `, r.zadaniTex] };
    }
    case 'vzdalenost': {
      const r = vzdalenostPostup(z.a, z.b);
      return { r, titulek: ['vzdálenost čísel ', r.zadaniTex, ' na ose'] };
    }
    case 'vzdalenaOd': {
      const r = vzdalenaOdPostup(z.a, z.d);
      return { r, titulek: [`čísla ve vzdálenosti ${z.d} od čísla `, texC(z.a)] };
    }
    case 'mezi': {
      const r = meziPostup(z.a, z.b);
      return { r, titulek: ['celá čísla ', r.zadaniTex] };
    }
    case 'sAbs': {
      const r = sAbsPostup(z.k);
      return { r, titulek: ['celá čísla ', r.zadaniTex] };
    }
    case 'absMensi': {
      const r = absMensiPostup(z.k, z.vcetne);
      return { r, titulek: ['celá čísla ', r.zadaniTex] };
    }
  }
}
