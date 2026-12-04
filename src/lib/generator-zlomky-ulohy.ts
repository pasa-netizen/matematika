// Generátor slovních úloh k tématu 2.09: slovní úlohy se zlomky.
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-001-ZV9-001):
//   1 = Na začátku – zlomek z celku po dílcích, jakou částí je daný počet, jaká část zbývá
//       (stejní jmenovatelé)
//   2 = Na cestě   – kolik zbylo, celek ze známé části, jaká část zbývá (různí jmenovatelé),
//       zdražení a zlevnění o část, sčítání a odčítání smíšených čísel v úloze
//   3 = Splněno    – část ze zbytku, celek ze zbytku, původní cena po zdražení nebo zlevnění,
//       úlohy na násobení a dělení zlomků
// Typy úloh vycházejí z úloh pro 7. ročník (sedovamatika.cz, úlohy CERMAT; skolaposkole.cz).

import { nsd, nsn, odecti, secti, tex, zl, type Zlomek } from './zlomky.ts';
import { vynasob } from './zlomky-nasobeni.ts';
import { resUlohu, type ZadaniUlohy } from './zlomky-ulohy.ts';
import { generuj as genScitani, rng } from './generator-zlomky.ts';
import { generuj as genNasobeni } from './generator-zlomky-nasobeni.ts';
import type { Priklad, Uroven } from './priklad.ts';

type Rng = ReturnType<typeof rng>;

/** Pravý zlomek v základním tvaru se jmenovatelem z rozsahu (čitatel nejvýš cMax). */
function zakladni(r: Rng, jMin: number, jMax: number, cMax = 99): Zlomek {
  for (let i = 0; i < 100; i++) {
    const j = r.cislo(jMin, jMax);
    const c = r.cislo(1, Math.min(j - 1, cMax));
    if (nsd(c, j) === 1) return zl(c, j);
  }
  return zl(1, jMin);
}

/** zlomek v textu úlohy */
const F = (z: Zlomek) => `$${tex(z)}$`;
/** číslo v textu úlohy (od 10 000 s mezerou) */
const N = (n: number) => (n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n));

interface Uloha {
  text: string;
  zadani: ZadaniUlohy;
  /** popisek za políčkem odpovědi, např. „Kč“ nebo „žáků“ */
  jednotka?: string;
  uvaha: string;
  napoveda: string;
}

type Sablona = (r: Rng) => Uloha | null;

/** Nezlomitelná mezera mezi číslem a jednotkou (12 Kč, 30 km), aby se nerozdělily na dva řádky. */
const nbsp = (t: string) => t.replace(/(\d) (?=(Kč|km|kg|l|let|litr\w*|stran|žáků|zaměstnanců|cen|dívek|minut)(?![\p{L}]))/gu, '$1\u00a0');

function zUlohy(id: string, uroven: Uroven, u: Uloha): Priklad {
  const res = resUlohu(u.zadani);
  const v = res.vysledek;
  const zlomkem = u.zadani.typ === 'jakaCast' || u.zadani.typ === 'zbyvajiciCast' || v.j !== 1;
  return {
    id,
    uroven,
    slovni: nbsp(u.text),
    zadaniTex: `${u.zadani.typ}: ${res.zadaniTex}`,
    odpoved: zlomkem ? { typ: 'zlomek', hodnota: v } : { typ: 'cislo', hodnota: v.c },
    reseni: [{ nadpis: u.uvaha, reseni: res }],
    jednotka: u.jednotka,
    napoveda: u.napoveda,
  };
}

function zeSablon(r: Rng, id: string, uroven: Uroven, sablony: Sablona[]): Priklad | null {
  for (let i = 0; i < 100; i++) {
    const u = r.vyber(sablony)(r);
    if (u) return zUlohy(id, uroven, u);
  }
  return null;
}

// ---------------------------------------------------------------------------
// Zlomek z celku

const NAP_CAST = 'Celek rozděl na tolik stejných dílků, kolik je ve jmenovateli. Spočítej jeden dílek a vynásob ho čitatelem.';
const uvahaCast = (z: Zlomek, n: number) => `Hledáme část z celku: ${F(z)} z ${N(n)}.`;

const CAST_Z_CELKU: Sablona[] = [
  (r) => {
    const z = zakladni(r, 2, 6);
    const n = z.j * r.cislo(Math.ceil(20 / z.j), Math.floor(32 / z.j));
    return {
      text: `Třída má ${n} žáků. ${F(z)} z nich jezdí do školy autobusem. Kolik žáků jezdí autobusem?`,
      zadani: { typ: 'castZCelku', zlomek: z, celek: zl(n) },
      jednotka: 'žáků',
      uvaha: uvahaCast(z, n),
      napoveda: NAP_CAST,
    };
  },
  (r) => {
    const z = zakladni(r, 2, 8);
    const n = z.j * r.cislo(Math.ceil(60 / z.j), Math.floor(300 / z.j));
    return {
      text: `Kniha má ${n} stran. Ema už přečetla ${F(z)} knihy. Kolik stran už přečetla?`,
      zadani: { typ: 'castZCelku', zlomek: z, celek: zl(n) },
      jednotka: 'stran',
      uvaha: uvahaCast(z, n),
      napoveda: NAP_CAST,
    };
  },
  (r) => {
    const z = zakladni(r, 2, 10);
    const n = z.j * 10 * r.cislo(2, 20);
    return {
      text: `Tatínek měl v peněžence ${N(n)} Kč. Za nákup zaplatil ${F(z)} těchto peněz. Kolik korun zaplatil?`,
      zadani: { typ: 'castZCelku', zlomek: z, celek: zl(n), jednotka: 'Kč' },
      jednotka: 'Kč',
      uvaha: uvahaCast(z, n),
      napoveda: NAP_CAST,
    };
  },
  (r) => {
    const z = zakladni(r, 2, 9);
    const n = z.j * r.cislo(Math.ceil(30 / z.j), Math.floor(240 / z.j));
    return {
      text: `Cesta na chatu měří ${n} km. Zatím jsme ujeli ${F(z)} cesty. Kolik kilometrů jsme už ujeli?`,
      zadani: { typ: 'castZCelku', zlomek: z, celek: zl(n), jednotka: 'km' },
      jednotka: 'km',
      uvaha: uvahaCast(z, n),
      napoveda: NAP_CAST,
    };
  },
  (r) => {
    const z = r.vyber([zl(1, 3), zl(1, 4), zl(1, 6), zl(3, 8), zl(5, 12), zl(1, 8)]);
    return {
      text: `Den má 24 hodin. Matěj prospí ${F(z)} dne. Kolik hodin denně spí?`,
      zadani: { typ: 'castZCelku', zlomek: z, celek: zl(24), jednotka: 'h' },
      jednotka: 'h',
      uvaha: uvahaCast(z, 24),
      napoveda: NAP_CAST,
    };
  },
];

// ---------------------------------------------------------------------------
// Jakou částí je daný počet

const NAP_JAKA = 'Napiš zlomek: nahoru část, dolů celek. Pak ho zkrať na základní tvar.';

const JAKA_CAST: Sablona[] = [
  (r) => {
    const z = zakladni(r, 2, 6);
    const k = r.cislo(Math.max(2, Math.ceil(5 / z.c)), 12);
    const [cast, celek] = [z.c * k, z.j * k];
    return {
      text: `Firma má ${celek} zaměstnanců a ${cast} z nich dojíždí do práce z jiného města. Jaká část zaměstnanců dojíždí?`,
      zadani: { typ: 'jakaCast', cast: zl(cast), celek: zl(celek) },
      uvaha: `Část (${cast} zaměstnanců) zapíšeme jako zlomek z celku (${celek} zaměstnanců).`,
      napoveda: NAP_JAKA,
    };
  },
  (r) => {
    const z = zakladni(r, 2, 8);
    const k = r.cislo(Math.max(2, Math.ceil(60 / z.j)), Math.floor(300 / z.j));
    const [cast, celek] = [z.c * k, z.j * k];
    if (cast < 5) return null;
    return {
      text: `Kniha má ${celek} stran. Eva už přečetla ${cast} stran. Jakou část knihy už přečetla?`,
      zadani: { typ: 'jakaCast', cast: zl(cast), celek: zl(celek) },
      uvaha: `Část (${cast} stran) zapíšeme jako zlomek z celku (${celek} stran).`,
      napoveda: NAP_JAKA,
    };
  },
  (r) => {
    const z = zakladni(r, 2, 6);
    const k = r.cislo(3, 15);
    const [cast, celek] = [z.c * k, z.j * k];
    return {
      text: `Cyklista má ujet ${celek} km. Zatím ujel ${cast} km. Jakou část cesty už ujel?`,
      zadani: { typ: 'jakaCast', cast: zl(cast), celek: zl(celek) },
      uvaha: `Část (${cast} km) zapíšeme jako zlomek z celku (${celek} km).`,
      napoveda: NAP_JAKA,
    };
  },
  (r) => {
    const z = zakladni(r, 2, 5);
    const k = r.cislo(Math.ceil(20 / z.j), Math.floor(32 / z.j));
    const [cast, celek] = [z.c * k, z.j * k];
    if (cast < 5) return null;
    return {
      text: `Ve třídě je ${celek} žáků, z toho ${cast} dívek. Jakou část třídy tvoří dívky?`,
      zadani: { typ: 'jakaCast', cast: zl(cast), celek: zl(celek) },
      uvaha: `Část (${cast} dívek) zapíšeme jako zlomek z celku (${celek} žáků).`,
      napoveda: NAP_JAKA,
    };
  },
  (r) => {
    const cast = r.vyber([10, 12, 15, 20, 24, 25, 30, 36, 40, 45, 48, 50]);
    return {
      text: `Hodina má 60 minut. Petr se ${cast} minut učil. Jakou část hodiny se učil?`,
      zadani: { typ: 'jakaCast', cast: zl(cast), celek: zl(60) },
      uvaha: `Část (${cast} minut) zapíšeme jako zlomek z celku (60 minut).`,
      napoveda: NAP_JAKA,
    };
  },
];

// ---------------------------------------------------------------------------
// Jaká část zbývá

const NAP_ZBYVA = 'Celek je 1. Sečti části, které znáš, a odečti je od 1.';
const UVAHA_ZBYVA = 'Celek je $1$. Od něj odečteme všechny části, které už známe.';

/** Dvě části se součtem menším než 1; stejní jmenovatelé (úroveň 1), nebo různí (úroveň 2). */
function dveCasti(r: Rng, ruzni: boolean): [Zlomek, Zlomek] | null {
  if (!ruzni) {
    const j = r.vyber([5, 7, 8, 9, 10, 11, 12]);
    const a = r.cislo(1, j - 2);
    const b = r.cislo(1, j - 1 - a);
    if (nsd(a, j) !== 1 || nsd(b, j) !== 1) return null;
    return [zl(a, j), zl(b, j)];
  }
  const a = zakladni(r, 2, 8);
  const b = zakladni(r, 2, 10);
  if (a.j === b.j || nsn(a.j, b.j) > 24) return null;
  const s = secti(a, b);
  // zbytek aspoň 1/12, aby úloha dávala smysl
  if (12 * (s.j - s.c) < s.j) return null;
  return [a, b];
}

function zbyvaSablony(ruzni: boolean): Sablona[] {
  const dve = (text: (a: Zlomek, b: Zlomek) => string): Sablona => (r) => {
    const c = dveCasti(r, ruzni);
    if (!c) return null;
    return { text: text(c[0], c[1]), zadani: { typ: 'zbyvajiciCast', casti: c }, uvaha: UVAHA_ZBYVA, napoveda: NAP_ZBYVA };
  };
  const sablony: Sablona[] = [
    dve((a, b) => `Tomáš snědl ${F(a)} pizzy a Jana ${F(b)} pizzy. Jaká část pizzy zbyla?`),
    dve((a, b) => `Lucie v pondělí přečetla ${F(a)} knihy a v úterý ${F(b)} knihy. Jakou část knihy jí ještě zbývá přečíst?`),
    dve((a, b) => `Na ${F(a)} zahrady je trávník a na ${F(b)} zahrady záhony. Zbytek zabírá ovocný sad. Jakou část zahrady zabírá sad?`),
    dve((a, b) => `Rodina dává ${F(a)} příjmů za bydlení a ${F(b)} za jídlo. Jaká část příjmů jí zbývá na ostatní výdaje?`),
  ];
  if (!ruzni) {
    sablony.push((r) => {
      const z = zakladni(r, 3, 10);
      return {
        text: `Mobil už spotřeboval ${F(z)} energie baterie. Jaká část energie v baterii zbývá?`,
        zadani: { typ: 'zbyvajiciCast', casti: [z] },
        uvaha: UVAHA_ZBYVA,
        napoveda: 'Celá baterie je 1. Odečti od 1 spotřebovanou část.',
      };
    });
  }
  return sablony;
}

// ---------------------------------------------------------------------------
// Kolik zbylo

const NAP_ZBYTEK = 'Nejdřív zjisti, jaká část zbyla (1 minus odebraná část). Pak ji vypočítej z celku.';
const UVAHA_ZBYTEK = 'Nejdřív zjistíme, jaká část celku zbyla. Tu pak vypočítáme z celku.';

const ZBYTEK: Sablona[] = [
  (r) => {
    const z = zakladni(r, 3, 9);
    const n = z.j * 10 * r.cislo(1, 12);
    return {
      text: `Babička měla ${N(n)} Kč. V obchodě utratila ${F(z)} peněz. Kolik korun jí zůstalo?`,
      zadani: { typ: 'zbytek', zlomek: z, celek: zl(n), jednotka: 'Kč' },
      jednotka: 'Kč',
      uvaha: UVAHA_ZBYTEK,
      napoveda: NAP_ZBYTEK,
    };
  },
  (r) => {
    const z = zakladni(r, 3, 8);
    const n = z.j * r.cislo(Math.ceil(40 / z.j), Math.floor(300 / z.j));
    return {
      text: `Řeka je dlouhá ${n} km. Vodáci už sjeli ${F(z)} jejího toku. Kolik kilometrů jim ještě zbývá?`,
      zadani: { typ: 'zbytek', zlomek: z, celek: zl(n), jednotka: 'km' },
      jednotka: 'km',
      uvaha: UVAHA_ZBYTEK,
      napoveda: NAP_ZBYTEK,
    };
  },
  (r) => {
    const z = zakladni(r, 3, 10);
    const n = z.j * r.cislo(Math.ceil(20 / z.j), Math.floor(200 / z.j));
    return {
      text: `V sudu bylo ${n} litrů vody. Na zalévání jsme spotřebovali ${F(z)} vody. Kolik litrů v sudu zůstalo?`,
      zadani: { typ: 'zbytek', zlomek: z, celek: zl(n), jednotka: 'l' },
      jednotka: 'l',
      uvaha: UVAHA_ZBYTEK,
      napoveda: NAP_ZBYTEK,
    };
  },
  (r) => {
    const z = zakladni(r, 3, 9);
    const n = z.j * r.cislo(Math.ceil(24 / z.j), Math.floor(90 / z.j));
    return {
      text: `V tombole je ${n} cen. Škola zajistila ${F(z)} cen, zbytek přinesli rodiče. Kolik cen přinesli rodiče?`,
      zadani: { typ: 'zbytek', zlomek: z, celek: zl(n) },
      jednotka: 'cen',
      uvaha: UVAHA_ZBYTEK,
      napoveda: NAP_ZBYTEK,
    };
  },
];

// ---------------------------------------------------------------------------
// Celek ze známé části

const NAP_CELEK = 'Známou hodnotu vyděl čitatelem: dostaneš jeden dílek. Celek má tolik dílků, kolik je ve jmenovateli.';
const uvahaCelek = (z: Zlomek, cast: number) => `Známe část (${F(z)} celku je ${N(cast)}) a hledáme celek.`;

const CELEK_Z_CASTI: Sablona[] = [
  (r) => {
    const z = zakladni(r, 2, 8);
    const d = r.cislo(2, 15);
    const cast = z.c * d;
    return {
      text: `Petr ušel ${cast} km, což je ${F(z)} celé trasy. Jak dlouhá je celá trasa?`,
      zadani: { typ: 'celekZCasti', zlomek: z, cast: zl(cast), jednotka: 'km' },
      jednotka: 'km',
      uvaha: uvahaCelek(z, cast),
      napoveda: NAP_CELEK,
    };
  },
  (r) => {
    const z = zakladni(r, 2, 8);
    const celek = z.j * r.cislo(Math.ceil(60 / z.j), Math.floor(320 / z.j));
    const cast = (celek / z.j) * z.c;
    return {
      text: `Eva přečetla ${cast} stran, což je ${F(z)} knihy. Kolik stran má celá kniha?`,
      zadani: { typ: 'celekZCasti', zlomek: z, cast: zl(cast) },
      jednotka: 'stran',
      uvaha: uvahaCelek(z, cast),
      napoveda: NAP_CELEK,
    };
  },
  (r) => {
    const z = r.vyber([zl(2, 5), zl(1, 3), zl(3, 8), zl(1, 4), zl(2, 7), zl(3, 7), zl(3, 10)]);
    const vek = z.j * r.cislo(Math.ceil(32 / z.j), Math.floor(60 / z.j));
    const roky = (vek / z.j) * z.c;
    return {
      text: `Tatínek si spočítal, že ve škole strávil ${F(z)} svého dosavadního života. Celkem studoval ${roky} let. Kolik let je tatínkovi?`,
      zadani: { typ: 'celekZCasti', zlomek: z, cast: zl(roky) },
      jednotka: 'let',
      uvaha: uvahaCelek(z, roky),
      napoveda: NAP_CELEK,
    };
  },
  (r) => {
    const z = zakladni(r, 2, 5);
    const celek = z.j * r.cislo(Math.ceil(20 / z.j), Math.floor(32 / z.j));
    const cast = (celek / z.j) * z.c;
    if (cast < 5) return null;
    return {
      text: `Ve třídě je ${cast} dívek. Dívky tvoří ${F(z)} všech žáků třídy. Kolik žáků má třída?`,
      zadani: { typ: 'celekZCasti', zlomek: z, cast: zl(cast) },
      jednotka: 'žáků',
      uvaha: uvahaCelek(z, cast),
      napoveda: NAP_CELEK,
    };
  },
  (r) => {
    const z = zakladni(r, 2, 9);
    const celek = z.j * r.cislo(2, 20);
    const cast = (celek / z.j) * z.c;
    return {
      text: `Myslím si číslo. ${F(z)} z mého čísla je ${cast}. Které číslo si myslím?`,
      zadani: { typ: 'celekZCasti', zlomek: z, cast: zl(cast) },
      uvaha: uvahaCelek(z, cast),
      napoveda: NAP_CELEK,
    };
  },
];

// ---------------------------------------------------------------------------
// Zdražení a zlevnění o část (dopředu)

const ZMENA_O: Sablona[] = [
  (r) => {
    const z = r.vyber([zl(1, 4), zl(1, 5), zl(1, 10), zl(1, 3), zl(2, 5)]);
    const p = z.j * 10 * r.cislo(3, 40);
    return {
      text: `Bunda stála ${N(p)} Kč. Obchod ji zdražil o ${F(z)} její ceny. Kolik stojí bunda teď?`,
      zadani: { typ: 'zmenaO', zlomek: z, smer: 'zvyseni', puvodni: zl(p), jednotka: 'Kč' },
      jednotka: 'Kč',
      uvaha: 'Zdražení počítáme z původní ceny a přičteme ho k ní.',
      napoveda: 'Vypočítej zlomek z původní ceny a přičti ho k původní ceně.',
    };
  },
  (r) => {
    const z = r.vyber([zl(1, 4), zl(1, 5), zl(1, 10), zl(1, 3), zl(2, 5), zl(3, 10)]);
    const p = z.j * 10 * r.cislo(10, 90);
    return {
      text: `Kolo stálo ${N(p)} Kč. Ve výprodeji ho zlevnili o ${F(z)} ceny. Kolik stojí kolo po slevě?`,
      zadani: { typ: 'zmenaO', zlomek: z, smer: 'snizeni', puvodni: zl(p), jednotka: 'Kč' },
      jednotka: 'Kč',
      uvaha: 'Slevu počítáme z původní ceny a odečteme ji od ní.',
      napoveda: 'Vypočítej zlomek z původní ceny a odečti ho od původní ceny.',
    };
  },
];

// ---------------------------------------------------------------------------
// Úroveň 3: část ze zbytku

const NAP_ZE_ZBYTKU = 'Nejdřív vypočítej první část a odečti ji. Druhou část počítej ze zbytku, ne z celku.';
const UVAHA_ZE_ZBYTKU = 'Pozor: druhá část se počítá ze zbytku, ne z celku. Postupujeme krok za krokem.';

/** Celek, ze kterého vyjde první část i část ze zbytku celá. */
function celekProZbytek(r: Rng, a: Zlomek, b: Zlomek, min: number, max: number, krok = 1): number | null {
  // celek = a.j · k; zbytek (a.j − a.c) · k musí být dělitelný b.j
  const kZakl = b.j / nsd(a.j - a.c, b.j);
  const zaklad = a.j * kZakl * krok;
  const lo = Math.ceil(min / zaklad);
  const hi = Math.floor(max / zaklad);
  if (lo > hi) return null;
  return zaklad * r.cislo(lo, hi);
}

const CAST_ZE_ZBYTKU: Sablona[] = [
  (r) => {
    const a = zakladni(r, 3, 9);
    const b = zakladni(r, 2, 5);
    const n = celekProZbytek(r, a, b, 600, 4000, 10);
    if (!n) return null;
    return {
      text: `Lenka měla našetřeno ${N(n)} Kč. Za svetr utratila ${F(a)} svých úspor a za knihu ${F(b)} zbytku. Kolik korun jí zůstalo?`,
      zadani: { typ: 'castZeZbytku', celek: zl(n), prvni: a, druhy: b, jednotka: 'Kč' },
      jednotka: 'Kč',
      uvaha: UVAHA_ZE_ZBYTKU,
      napoveda: NAP_ZE_ZBYTKU,
    };
  },
  (r) => {
    const a = r.vyber([zl(1, 3), zl(1, 4), zl(2, 5), zl(1, 5), zl(3, 10)]);
    const b = r.vyber([zl(1, 2), zl(1, 3), zl(1, 4), zl(2, 3)]);
    const n = celekProZbytek(r, a, b, 40, 90);
    if (!n) return null;
    return {
      text: `Adam měl v nádrži auta ${n} litrů benzinu. Cestou na dovolenou spotřeboval ${F(a)} benzinu a během dovolené ${F(b)} zbytku. Kolik litrů mu zbylo na cestu zpět?`,
      zadani: { typ: 'castZeZbytku', celek: zl(n), prvni: a, druhy: b, jednotka: 'l' },
      jednotka: 'l',
      uvaha: UVAHA_ZE_ZBYTKU,
      napoveda: NAP_ZE_ZBYTKU,
    };
  },
  (r) => {
    const a = zakladni(r, 3, 8);
    const b = zakladni(r, 2, 4);
    const n = celekProZbytek(r, a, b, 20, 240);
    if (!n) return null;
    return {
      text: `V sudu bylo ${n} litrů vody. Nejdřív jsme odlili ${F(a)} vody, potom ještě ${F(b)} zbytku. Kolik litrů vody v sudu zůstalo?`,
      zadani: { typ: 'castZeZbytku', celek: zl(n), prvni: a, druhy: b, jednotka: 'l' },
      jednotka: 'l',
      uvaha: UVAHA_ZE_ZBYTKU,
      napoveda: NAP_ZE_ZBYTKU,
    };
  },
  (r) => {
    const a = zakladni(r, 3, 6);
    const b = zakladni(r, 2, 5);
    const n = celekProZbytek(r, a, b, 60, 400);
    if (!n) return null;
    return {
      text: `Kniha má ${n} stran. První týden přečetl Jakub ${F(a)} knihy, druhý týden ${F(b)} zbytku. Kolik stran mu ještě zbývá přečíst?`,
      zadani: { typ: 'castZeZbytku', celek: zl(n), prvni: a, druhy: b },
      jednotka: 'stran',
      uvaha: UVAHA_ZE_ZBYTKU,
      napoveda: NAP_ZE_ZBYTKU,
    };
  },
];

// ---------------------------------------------------------------------------
// Úroveň 3: celek ze zbytku

const NAP_CELEK_ZBYTEK = 'Zjisti, jakou část celku tvoří zbytek (1 minus součet částí). Pak z ní dopočítej celek přes jeden dílek.';
const UVAHA_CELEK_ZBYTEK = 'Zjistíme, jakou část celku tvoří zbytek, a z ní dopočítáme celek.';

/** Celek a zbytek pro úlohu „části celku, zbylo …“. Vrací null, když čísla nevyjdou hezky. */
function celekZeZbytkuCisla(r: Rng, casti: Zlomek[], zeZbytku: boolean, min: number, max: number, krok = 1) {
  const skutecne = zeZbytku ? [casti[0], vynasob(casti[1], odecti(zl(1), casti[0]))] : casti;
  const soucet = skutecne.reduce((x, y) => secti(x, y), zl(0));
  if (soucet.c >= soucet.j) return null;
  let L = krok;
  for (const c of skutecne) L = nsn(L, c.j);
  const lo = Math.ceil(min / L);
  const hi = Math.floor(max / L);
  if (lo > hi) return null;
  const celek = L * r.cislo(lo, hi);
  const zb = vynasob(odecti(zl(1), soucet), zl(celek));
  if (zb.j !== 1 || zb.c <= 0) return null;
  return { celek, zbytek: zb.c };
}

const CELEK_ZE_ZBYTKU: Sablona[] = [
  (r) => {
    const c = dveCasti(r, true);
    if (!c) return null;
    const x = celekZeZbytkuCisla(r, c, false, 200, 900);
    if (!x) return null;
    return {
      text: `Rodina jela na dovolenou. První den ujela ${F(c[0])} cesty, druhý den ${F(c[1])} cesty a třetí den zbývajících ${x.zbytek} km. Jak dlouhá byla celá cesta?`,
      zadani: { typ: 'celekZeZbytku', casti: c, zbytek: zl(x.zbytek), jednotka: 'km' },
      jednotka: 'km',
      uvaha: UVAHA_CELEK_ZBYTEK,
      napoveda: NAP_CELEK_ZBYTEK,
    };
  },
  (r) => {
    const c = dveCasti(r, true);
    if (!c) return null;
    const x = celekZeZbytkuCisla(r, c, false, 60, 400);
    if (!x) return null;
    return {
      text: `Pepa přečetl první den ${F(c[0])} knihy, druhý den ${F(c[1])} knihy a zbývá mu ještě ${x.zbytek} stran. Kolik stran má kniha?`,
      zadani: { typ: 'celekZeZbytku', casti: c, zbytek: zl(x.zbytek) },
      jednotka: 'stran',
      uvaha: UVAHA_CELEK_ZBYTEK,
      napoveda: NAP_CELEK_ZBYTEK,
    };
  },
  (r) => {
    const c = dveCasti(r, true);
    if (!c) return null;
    const x = celekZeZbytkuCisla(r, c, false, 6000, 30000, 1000);
    if (!x) return null;
    return {
      text: `Rodina koupila počítač na splátky. První rok zaplatila ${F(c[0])} ceny, druhý rok ${F(c[1])} ceny a třetí rok zbývajících ${N(x.zbytek)} Kč. Kolik stál počítač?`,
      zadani: { typ: 'celekZeZbytku', casti: c, zbytek: zl(x.zbytek), jednotka: 'Kč' },
      jednotka: 'Kč',
      uvaha: UVAHA_CELEK_ZBYTEK,
      napoveda: NAP_CELEK_ZBYTEK,
    };
  },
  (r) => {
    const a = r.vyber([zl(1, 3), zl(1, 4), zl(1, 5), zl(2, 5), zl(1, 2)]);
    const b = r.vyber([zl(1, 2), zl(1, 3), zl(2, 5), zl(1, 4), zl(3, 4)]);
    const x = celekZeZbytkuCisla(r, [a, b], true, 300, 3000, 10);
    if (!x) return null;
    return {
      text: `Jana nejdřív utratila ${F(a)} peněz z peněženky, potom ${F(b)} zbytku. Zůstalo jí ${N(x.zbytek)} Kč. Kolik korun měla v peněžence na začátku?`,
      zadani: { typ: 'celekZeZbytku', casti: [a, b], zeZbytku: true, zbytek: zl(x.zbytek), jednotka: 'Kč' },
      jednotka: 'Kč',
      uvaha: 'Druhá část se počítá ze zbytku. Nejdřív ji vyjádříme jako část celku, pak zjistíme, jakou část celku tvoří to, co zůstalo.',
      napoveda: 'Druhou část vyjádři jako část celku: zlomek ze zbytku vynásob zbytkem po první části. Pak postupuj jako obvykle.',
    };
  },
];

// ---------------------------------------------------------------------------
// Úroveň 3: původní cena po změně

const NAP_PUVODNI = 'Původní cena je celek (1). Po zdražení je nová cena 1 + zdražení, třeba o pětinu: 6/5 původní ceny. Novou cenu vyděl čitatelem a vynásob jmenovatelem.';

const PUVODNI: Sablona[] = [
  (r) => {
    const z = r.vyber([zl(1, 5), zl(1, 4), zl(1, 10), zl(1, 3), zl(1, 6)]);
    const p = z.j * 100 * r.cislo(3, 30);
    const nova = (p / z.j) * (z.j + z.c);
    const ptame = r.dalsi() < 0.5 ? 'puvodni' : 'rozdil';
    return {
      text: `Zájezd byl zdražen o ${F(z)} původní ceny na ${N(nova)} Kč. ${ptame === 'puvodni' ? 'Kolik stál zájezd před zdražením?' : 'O kolik korun byl zájezd zdražen?'}`,
      zadani: { typ: 'puvodni', zlomek: z, smer: 'zvyseni', nova: zl(nova), ptame, jednotka: 'Kč' },
      jednotka: 'Kč',
      uvaha: `Nová cena je $1 + ${tex(z)} = ${tex(secti(zl(1), z))}$ původní ceny. Známe část a hledáme celek.`,
      napoveda: NAP_PUVODNI,
    };
  },
  (r) => {
    const z = r.vyber([zl(1, 4), zl(1, 5), zl(1, 3), zl(2, 5), zl(1, 10), zl(3, 10)]);
    const p = z.j * 10 * r.cislo(10, 60);
    const nova = (p / z.j) * (z.j - z.c);
    return {
      text: `Po slevě o ${F(z)} původní ceny stojí boty ${N(nova)} Kč. Kolik stály boty před slevou?`,
      zadani: { typ: 'puvodni', zlomek: z, smer: 'snizeni', nova: zl(nova), ptame: 'puvodni', jednotka: 'Kč' },
      jednotka: 'Kč',
      uvaha: `Cena po slevě je $1 - ${tex(z)} = ${tex(odecti(zl(1), z))}$ původní ceny. Známe část a hledáme celek.`,
      napoveda: 'Původní cena je celek (1). Po slevě zbývá 1 minus sleva. Známou cenu vyděl čitatelem a vynásob jmenovatelem.',
    };
  },
  (r) => {
    const z = r.vyber([zl(1, 5), zl(1, 4), zl(1, 3), zl(2, 5), zl(3, 8)]);
    const p = z.j * 100 * r.cislo(5, 25);
    const nova = (p / z.j) * (z.j - z.c);
    return {
      text: `Během prosince odvezli ze skladu ${F(z)} posypové soli a ve skladu zbylo ještě ${N(nova)} kg. Kolik kilogramů soli odvezli?`,
      zadani: { typ: 'puvodni', zlomek: z, smer: 'snizeni', nova: zl(nova), ptame: 'rozdil', jednotka: 'kg' },
      jednotka: 'kg',
      uvaha: `Ve skladu zbylo $1 - ${tex(z)} = ${tex(odecti(zl(1), z))}$ původního množství. Z toho zjistíme, kolik soli bylo na začátku.`,
      napoveda: 'Zbylé množství je 1 minus odvezená část. Dopočítej původní množství a pak odvezenou část.',
    };
  },
];

// ---------------------------------------------------------------------------

export type TypPrikladu =
  | 'castZCelku'
  | 'jakaCast'
  | 'zbyvajiciCast'
  | 'zbytek'
  | 'celekZCasti'
  | 'zmenaO'
  | 'scitani'
  | 'castZeZbytku'
  | 'celekZeZbytku'
  | 'puvodni'
  | 'nasobeni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
  slovni?: boolean;
}

type Gen = (r: Rng, id: string, seed: number) => Priklad;

const ze = (sablony: Sablona[], uroven: Uroven): Gen => (r, id) => zeSablon(r, id, uroven, sablony) ?? zeSablon(r, id, uroven, CAST_Z_CELKU)!;

const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: {
    castZCelku: ze(CAST_Z_CELKU, 1),
    jakaCast: ze(JAKA_CAST, 1),
    zbyvajiciCast: ze(zbyvaSablony(false), 1),
  },
  2: {
    zbytek: ze(ZBYTEK, 2),
    celekZCasti: ze(CELEK_Z_CASTI, 2),
    zbyvajiciCast: ze(zbyvaSablony(true), 2),
    zmenaO: ze(ZMENA_O, 2),
    // slovní úloha na sčítání a odčítání zlomků a smíšených čísel (téma 2.06)
    scitani: (_r, id, seed) => ({ ...genScitani(3, seed, { slovni: true }), id, uroven: 2 }),
  },
  3: {
    castZeZbytku: ze(CAST_ZE_ZBYTKU, 3),
    celekZeZbytku: ze(CELEK_ZE_ZBYTKU, 3),
    puvodni: ze(PUVODNI, 3),
    // slovní úloha na násobení a dělení zlomků (téma 2.07)
    nasobeni: (r, id, seed) => ({ ...genNasobeni(3, seed, { typ: r.dalsi() < 0.5 ? 'slovniNasob' : 'slovniDel' }), id }),
  },
};

const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['castZCelku', 0.4], ['jakaCast', 0.3], ['zbyvajiciCast', 0.3]],
  2: [['zbytek', 0.25], ['celekZCasti', 0.3], ['zbyvajiciCast', 0.15], ['zmenaO', 0.15], ['scitani', 0.15]],
  3: [['castZeZbytku', 0.3], ['celekZeZbytku', 0.3], ['puvodni', 0.25], ['nasobeni', 0.15]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r = rng(seed);
  const id = `u${uroven}-${seed}`;
  const t = r.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ as TypPrikladu] ? (volby.typ as TypPrikladu) : undefined;
  if (!typ) {
    let s = 0;
    for (const [k, v] of VAHY[uroven]) {
      s += v;
      if (t < s) {
        typ = k;
        break;
      }
    }
    typ ??= VAHY[uroven][VAHY[uroven].length - 1][0];
  }
  return TYPY[uroven][typ]!(r, id, seed);
}
