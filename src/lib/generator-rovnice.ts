// Generátor příkladů k tématu 2.52: lineární rovnice, zkouška, výpočet neznámé ze vzorce.
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-005-ZV9-018 „Řeší reálné problémy pomocí rovnic
// a nerovnic.“):
//   Na začátku  „Řeší lineární rovnici … pomocí modelů.“
//   Na cestě    „Řeší lineární rovnici … (úvahou, experimentem, ekvivalentními úpravami).“
//   Splněno     „Řeší úlohy včetně úloh z reálného světa pomocí lineárních rovnic …“, „Interpretuje
//               rovnice a jejich řešení v rámci daného kontextu.“
// Na webu:
//   1 = Na začátku – rovnice z rovnoramenných vah (Nováková 2013: model vah), jednoduché rovnice na jednu
//       a dvě úpravy, je číslo řešením? (zkouška dosazením, metoda pokus – omyl), myslím si číslo
//       (Hejný, Jirotková 2010)
//   2 = Na cestě   – neznámá na obou stranách (Hejný: 4x = x + 6 + 6), závorky (4(x + 1) = 3x + 7),
//       minus před závorkou, kořen zlomkem, vyjádření neznámé z jednoduchého vzorce (VŠCHT: s = vt,
//       o = 2πr; pracovní list ZŠ: o = 4a, S = ab), výpočet neznámé ze vzorce (Hejný: c = 4h + 20)
//   3 = Splněno    – zlomky a desetinná čísla, druhé mocniny, které se odečtou, kolik má rovnice řešení
//       (Hejný: 21 + 12x = 4(3x − 1) + 25 splní každé číslo), vzorce s více operacemi
//       (VŠCHT: S = (a + c)v/2), slovní úlohy z reálného světa (Hejný: góly, obdélník, věk, myslím si číslo)

import { jeKorenPostup, resRovnici, texCislo, vahyPostup, vahyZapis, vzorecPostup, zkouskaKrok, type ReseniRov, type VahyZadani } from './rovnice.ts';
import { zl, type Krok } from './zlomky.ts';
import type { ChybaOdpovedi } from './mnohocleny.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

// ---------------------------------------------------------------------------
// Pomocné funkce

const nenula = (r0: Rng, a: number, b: number) => {
  for (;;) {
    const x = r0.cislo(a, b);
    if (x) return x;
  }
};

/** Člen v zápisu: koeficient a mocnina neznámé (0 = číslo, 1 = x, 2 = x²). */
type Cl = [number, 0 | 1 | 2];
/** Strana rovnice v zápisu, který jde přečíst: 3x - 4, -x + 2, x^2 + 5. */
function strana(cleny: Cl[], x = 'x'): string {
  const c = cleny.filter(([k]) => k !== 0);
  if (!c.length) return '0';
  return c
    .map(([k, m], i) => {
      const abs = Math.abs(k);
      const t = m === 0 ? String(abs) : `${abs === 1 ? '' : abs}${x}${m === 2 ? '^2' : ''}`;
      if (i === 0) return k < 0 ? `-${t}` : t;
      return k < 0 ? `- ${t}` : `+ ${t}`;
    })
    .join(' ');
}
/** Číslo do závorky: x + 3, x - 3. */
const plusMinus = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);
const koef = (k: number, x = 'x') => (k === 1 ? x : k === -1 ? `-${x}` : `${k}${x}`);

function priklad(id: string, u: Uroven, x: Omit<Priklad, 'id' | 'uroven'>): Priklad {
  return { id, uroven: u, ...x };
}

const NAP_ROVNICE = 'Na obou stranách rovnice dělej vždycky totéž, jako na vahách: přičti nebo odečti stejné číslo, vynásob nebo vyděl stejným nenulovým číslem. Neznámé převeď na jednu stranu, čísla na druhou. Výsledek ověř zkouškou.';

/** Úloha „vyřeš rovnici“ s odpovědí kořen. */
function rovnicePriklad(id: string, u: Uroven, zapis: string, v: { napoveda?: string; uvod?: Krok[]; slovni?: string; pokyn?: string; vahy?: VahyZadani } = {}): Priklad {
  const r: ReseniRov = v.vahy ? vahyPostup(v.vahy) : resRovnici(zapis, { zkouska: true });
  if (r.druh !== 'jedno') throw new Error(`${id}: ${zapis} nemá jedno řešení`);
  if (v.vahy) r.kroky.push(zkouskaKrok(r.rovnice, r.koren!));
  const reseni = v.uvod ? { ...r, kroky: [...v.uvod, ...r.kroky] } : r;
  return priklad(id, u, {
    slovni: v.slovni,
    pokyn: v.slovni ? undefined : (v.pokyn ?? 'Vyřeš rovnici a udělej zkoušku.'),
    zadaniTex: r.zadaniTex,
    zobrazeniTex: v.vahy ? '' : r.zadaniTex,
    odpoved: { typ: 'koren', rovnice: zapis, hodnota: r.koren!, tex: r.zaverTex },
    reseni: [{ reseni }],
    napoveda: v.napoveda ?? NAP_ROVNICE,
    vahy: v.vahy,
  });
}

/** Rovnice s celočíselným kořenem k: a·x + b = c·x + d. */
function linearni(r0: Rng, k: number, rozsah: { a: [number, number]; c: [number, number]; b: [number, number] }, obe = false): string {
  for (;;) {
    const a = r0.cislo(...rozsah.a);
    const c = r0.cislo(...rozsah.c);
    if (a === c || a === 0 || (obe && c === 0)) continue;
    const b = r0.cislo(...rozsah.b);
    const d = (a - c) * k + b;
    if (Math.abs(d) > 40 || (c === 0 && b === 0)) continue;
    return `${strana([[a, 1], [b, 0]])} = ${strana([[c, 1], [d, 0]])}`;
  }
}

// ---------------------------------------------------------------------------
// Úroveň 1: modely, úvaha, zkouška

/** Rovnice z vah (Nováková 2013: rovnoramenné váhy). */
function vahy(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const k = r0.cislo(1, 6);
    const a = r0.cislo(1, 5);
    const c = r0.cislo(0, a - 1);
    const b = r0.cislo(0, 8);
    const d = (a - c) * k + b;
    if (d > 16 || a + b > 10 || c + d > 16 || (c === 0 && b === 0 && a === 1)) continue;
    const v: VahyZadani = r0.dalsi() < 0.35 ? { l: { x: c, c: d }, p: { x: a, c: b } } : { l: { x: a, c: b }, p: { x: c, c: d } };
    return rovnicePriklad(id, u, vahyZapis(v), {
      vahy: v,
      pokyn: 'Váhy jsou v rovnováze. Všechna neznámá závaží váží stejně. Kolik kilogramů váží jedno neznámé závaží? Napiš třeba x = 2.',
      napoveda: 'Z obou misek můžeš odebrat stejná závaží a váhy zůstanou v rovnováze. Odeber neznámá závaží, aby zůstala jen na jedné misce, pak závaží 1 kg. Nakonec rozděl obě misky na stejný počet dílů.',
    });
  }
}

/** Rovnice na jednu úpravu: x + 5 = 12, x − 4 = 9, 3x = 18, x/4 = 5. */
function jednaUprava(r0: Rng, id: string, u: Uroven): Priklad {
  const x = r0.vyber(['x', 'x', 'y', 'a', 'n']);
  const druh = r0.cislo(0, 3);
  const k = druh === 1 || druh === 0 ? r0.cislo(-6, 15) : r0.cislo(1, 12);
  let z: string;
  let nap: string;
  if (druh === 0) {
    const b = r0.cislo(2, 15);
    z = `${x} + ${b} = ${k + b}`;
    nap = `K neznámé se přičítá ${b}. Odečti ${b} od obou stran rovnice.`;
  } else if (druh === 1) {
    const b = r0.cislo(2, 15);
    z = `${x} - ${b} = ${k - b}`;
    nap = `Od neznámé se odečítá ${b}. Přičti ${b} k oběma stranám rovnice.`;
  } else if (druh === 2) {
    const a = r0.cislo(2, 9) * (r0.dalsi() < 0.2 ? -1 : 1);
    z = `${a}${x} = ${a * k}`;
    nap = `Neznámá se násobí číslem ${a}. Vyděl obě strany rovnice číslem ${a}.`;
  } else {
    const a = r0.cislo(2, 6);
    z = `${x}/${a} = ${k}`;
    nap = `Neznámá se dělí číslem ${a}. Vynásob obě strany rovnice číslem ${a}.`;
  }
  return rovnicePriklad(id, u, z, { napoveda: nap });
}

/** Rovnice na dvě úpravy: 3x + 4 = 19, 5 + 2x = 11, 4x − 7 = 13. */
function dveUpravy(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const x = r0.vyber(['x', 'x', 'y', 'a']);
    const k = r0.cislo(1, 10);
    const a = r0.cislo(2, 9);
    const b = nenula(r0, -12, 15);
    const c = a * k + b;
    if (c <= 0) continue;
    const z = r0.dalsi() < 0.25 && b > 0 ? `${b} + ${a}${x} = ${c}` : `${strana([[a, 1], [b, 0]], x)} = ${c}`;
    return rovnicePriklad(id, u, z, {
      napoveda: 'Nejdřív se zbav čísla, které se k neznámé přičítá nebo odečítá: udělej opačnou operaci na obou stranách. Pak vyděl obě strany číslem u neznámé.',
    });
  }
}

/** Je číslo řešením? Zkouška dosazením (metoda pokus – omyl, Hejný: dosazovací strategie). */
function jeKoren(r0: Rng, id: string, u: Uroven): Priklad {
  const k = r0.cislo(-4, 8);
  let zapis: string;
  if (r0.dalsi() < 0.5) zapis = linearni(r0, k, { a: [2, 6], c: [0, 3], b: [-9, 9] });
  else {
    const a = r0.cislo(2, 5);
    const b = nenula(r0, -6, 6);
    zapis = `${a}(x ${plusMinus(b)}) = ${a * (k + b)}`;
  }
  const ano = r0.dalsi() < 0.5;
  const t = ano ? k : k + r0.vyber([-2, -1, 1, 2]);
  const r = jeKorenPostup(zapis, String(t));
  return priklad(id, u, {
    pokyn: `Je číslo ${$(texCislo(zl(t)))} řešením rovnice? Rozhodni zkouškou.`,
    zadaniTex: r.zadaniTex,
    zobrazeniTex: r.zadaniTex,
    odpoved: { typ: 'anoNe', ano: r.plati },
    reseni: [{ reseni: r }],
    napoveda: 'Dosaď číslo za neznámou zvlášť do levé a zvlášť do pravé strany. Když vyjdou obě strany stejně, číslo je řešením.',
  });
}
const $ = (t: string) => `$${t}$`;

/** Myslím si číslo (Hejný, Jirotková 2010). */
function myslim(r0: Rng, id: string, u: Uroven): Priklad {
  const k = r0.cislo(2, 15);
  const druh = r0.cislo(0, 2);
  let text: string;
  let z: string;
  if (druh === 0) {
    const a = r0.cislo(2, 6);
    const b = r0.cislo(1, 20);
    text = `Myslím si číslo. Když ho vynásobím ${a} a k výsledku přičtu ${b}, dostanu ${a * k + b}. Jaké číslo si myslím?`;
    z = `${a}x + ${b} = ${a * k + b}`;
  } else if (druh === 1) {
    const a = r0.cislo(2, 5);
    const b = r0.cislo(1, 9);
    text = `Myslím si číslo. Když k němu přičtu ${b} a součet vynásobím ${a}, dostanu ${a * (k + b)}. Jaké číslo si myslím?`;
    z = `${a}(x + ${b}) = ${a * (k + b)}`;
  } else {
    const a = r0.cislo(2, 4);
    const b = r0.cislo(1, 3 * k);
    text = `Myslím si číslo. Když ho vynásobím ${a} a odečtu ${b}, dostanu totéž, jako když k myšlenému číslu přičtu ${(a - 1) * k - b}.`;
    if ((a - 1) * k - b <= 0) return myslim(r0, id, u);
    text += ' Jaké číslo si myslím?';
    z = `${a}x - ${b} = x + ${(a - 1) * k - b}`;
  }
  return rovnicePriklad(id, u, z, {
    slovni: text,
    uvod: [{ popis: 'Myšlené číslo označ $x$ a zapiš, co se s ním děje, jako rovnici:', latex: resRovnici(z).zadaniTex }],
    napoveda: 'Myšlené číslo označ x. Zapiš slovní popis jako rovnici a vyřeš ji. Nakonec zkontroluj, že číslo opravdu dá to, co říká zadání.',
  });
}

// ---------------------------------------------------------------------------
// Úroveň 2: ekvivalentní úpravy, jednoduché vzorce

/** Neznámá na obou stranách (Hejný: 4x = x + 6 + 6). */
function obeStrany(r0: Rng, id: string, u: Uroven): Priklad {
  const k = r0.cislo(-8, 10);
  return rovnicePriklad(id, u, linearni(r0, k, { a: [-6, 9], c: [-5, 8], b: [-12, 12] }, true));
}

/** Závorky (Hejný: 4(x + 1) = 3x + 7). */
function zavorky(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const k = r0.cislo(-6, 9);
    const a = r0.vyber([-4, -3, -2, -1, 2, 3, 4, 5, 6]);
    const b = nenula(r0, -7, 7);
    const druh = r0.cislo(0, 2);
    let z: string;
    if (druh === 0) {
      const c = r0.cislo(-4, 6);
      if (c === a) continue;
      const d = a * (k + b) - c * k;
      z = `${a === 1 ? '' : a === -1 ? '-' : a}(x ${plusMinus(b)}) = ${strana([[c, 1], [d, 0]])}`;
    } else if (druh === 1) {
      const c = nenula(r0, -5, 6);
      const d = nenula(r0, -6, 6);
      if (a === c) continue;
      const e = a * (k + b) - c * (k + d);
      z = `${a === 1 ? '' : a === -1 ? '-' : a}(x ${plusMinus(b)}) = ${c === 1 ? '' : c === -1 ? '-' : c}(x ${plusMinus(d)})${e ? ` ${plusMinus(e)}` : ''}`;
    } else {
      const c = r0.cislo(2, 5);
      const e = r0.cislo(-6, 6);
      const p = r0.cislo(1, 4);
      // 3(2x − 1) + e = p·x + q
      const q = c * (p + 1) * k + c * b + e - p * k;
      if (Math.abs(q) > 50) continue;
      z = `${c}(${p + 1}x ${plusMinus(b)})${e ? ` ${plusMinus(e)}` : ''} = ${strana([[p, 1], [q, 0]])}`;
    }
    if (z.includes('(x + 0)')) continue;
    return rovnicePriklad(id, u, z, { napoveda: 'Nejdřív roznásob závorky a na každé straně sečti podobné členy. Pak převeď neznámé na jednu stranu a čísla na druhou.' });
  }
}

/** Minus před závorkou: 5 − (2x − 3) = x + 2. */
function minusZavorka(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const k = r0.cislo(-5, 8);
    const a = r0.cislo(1, 5);
    const b = nenula(r0, -8, 8);
    const e = r0.cislo(1, 20);
    const c = r0.cislo(-3, 4);
    if (c === -a) continue;
    const d = e - (a * k + b) - c * k;
    const z = `${e} - (${koef(a)} ${plusMinus(b)}) = ${strana([[c, 1], [d, 0]])}`;
    return rovnicePriklad(id, u, z, { napoveda: 'Před závorkou je minus: odečítáš celou závorku, a tak změň znaménko u každého členu v závorce. Pak řeš jako obvykle.' });
  }
}

/** Kořen je zlomek: 3x + 1 = 3 → x = 2/3. */
function zlomkovyKoren(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const a = r0.cislo(2, 9);
    const c = r0.cislo(-3, a - 1);
    if (c === a) continue;
    const n = nenula(r0, -11, 11);
    const m = a - c;
    if (n % m === 0 || m === 1) continue;
    const b = r0.cislo(-9, 9);
    const d = n + b;
    const z = `${strana([[a, 1], [b, 0]])} = ${strana([[c, 1], [d, 0]])}`;
    return rovnicePriklad(id, u, z, { napoveda: `${NAP_ROVNICE} Když dělení nevyjde beze zbytku, napiš výsledek jako zlomek v základním tvaru, třeba x = 2/3.` });
  }
}

interface VzorecDef {
  zapis: string;
  /** neznámá: správný výraz (text) a typické chyby */
  nezname: Record<string, ChybaOdpovedi[]>;
  popis: string;
}
const OBRACENE = 'Máš to obráceně: když se neznámá násobí, vyděl tím druhou stranu. Zkouška: dosaď čísla do svého výsledku a pak do původního vzorce.';
const VZORCE1: VzorecDef[] = [
  { zapis: 's = vt', nezname: { v: [{ vyraz: 't/s', zprava: OBRACENE }, { vyraz: 's*t', zprava: OBRACENE }], t: [{ vyraz: 'v/s', zprava: OBRACENE }, { vyraz: 's*v', zprava: OBRACENE }] }, popis: 'dráha $s$, rychlost $v$, čas $t$' },
  { zapis: 'o = 4a', nezname: { a: [{ vyraz: '4o', zprava: OBRACENE }, { vyraz: 'o - 4', zprava: 'Strana se násobí čtyřmi, ne přičítá. Vyděl obě strany čtyřmi.' }] }, popis: 'obvod čtverce $o$, strana $a$' },
  { zapis: 'S = ab', nezname: { a: [{ vyraz: 'S*b', zprava: OBRACENE }, { vyraz: 'b/S', zprava: OBRACENE }], b: [{ vyraz: 'S*a', zprava: OBRACENE }, { vyraz: 'a/S', zprava: OBRACENE }] }, popis: 'obsah obdélníku $S$, strany $a$ a $b$' },
  { zapis: 'o = 2πr', nezname: { r: [{ vyraz: 'o*2π', zprava: OBRACENE }, { vyraz: 'o/2*π', zprava: 'Vyděl celým součinem 2π: r = o/(2π). Bez závorky bys π násobil/a.' }] }, popis: 'délka kružnice $o$, poloměr $r$' },
  { zapis: 'V = abc', nezname: { c: [{ vyraz: 'V*a*b', zprava: OBRACENE }, { vyraz: 'V/a*b', zprava: 'Vyděl celým součinem ab: c = V/(ab).' }] }, popis: 'objem kvádru $V$, hrany $a$, $b$, $c$' },
  { zapis: 'm = ρ*V', nezname: { V: [{ vyraz: 'ρ/m', zprava: OBRACENE }, { vyraz: 'm*ρ', zprava: OBRACENE }], ρ: [{ vyraz: 'V/m', zprava: OBRACENE }] }, popis: 'hmotnost $m$, hustota $ρ$, objem $V$' },
  { zapis: 'U = R*I', nezname: { I: [{ vyraz: 'R/U', zprava: OBRACENE }, { vyraz: 'U*R', zprava: OBRACENE }], R: [{ vyraz: 'I/U', zprava: OBRACENE }] }, popis: 'napětí $U$, odpor $R$, proud $I$' },
  { zapis: 'z = p - s', nezname: { s: [{ vyraz: 'z - p', zprava: 'Pozor na znaménka: když se s odečítá, převeď ho na druhou stranu jako kladné. Z z = p − s plyne s = p − z.' }, { vyraz: 'p + z', zprava: 'Pozor na znaménka. Zkus dosadit čísla: p = 10, s = 3, pak z = 7. Platí s = 10 − 7?' }], p: [{ vyraz: 'z - s', zprava: 'Když se s odečítá, k oběma stranám ho přičti: p = z + s.' }] }, popis: 'zůstatek $z$, příjem $p$, výdaj $s$' },
];
const VZORCE2: VzorecDef[] = [
  { zapis: 'o = 2(a + b)', nezname: { b: [{ vyraz: 'o/2 + a', zprava: 'Když se a přičítá, od obou stran ho odečti.' }, { vyraz: 'o - 2a', zprava: 'Nejdřív vyděl obě strany dvěma (celou závorku), pak teprve odečti a.' }, { vyraz: 'o/2 - 2a', zprava: 'Po vydělení dvěma zbude v závorce a + b, odečítáš tedy jen a.' }], a: [{ vyraz: 'o - 2b', zprava: 'Nejdřív vyděl obě strany dvěma (celou závorku), pak teprve odečti b.' }, { vyraz: 'o/2 + b', zprava: 'Když se b přičítá, od obou stran ho odečti.' }] }, popis: 'obvod obdélníku $o$, strany $a$ a $b$' },
  { zapis: 'o = 2a + 2b', nezname: { a: [{ vyraz: 'o/2 - 2b', zprava: 'Vyděl dvěma celou pravou stranu, tedy i 2b: a = (o − 2b)/2.' }, { vyraz: 'o - 2b/2', zprava: 'Dvěma vyděl celou stranu o − 2b, dej ji do závorky: a = (o − 2b)/2.' }] }, popis: 'obvod obdélníku $o$, strany $a$ a $b$' },
  { zapis: 'S = (a*v)/2', nezname: { v: [{ vyraz: 'S/(2a)', zprava: 'Dvojka je ve jmenovateli: obě strany jí vynásob, ne vyděl. v = 2S/a.' }, { vyraz: 'a/(2S)', zprava: OBRACENE }], a: [{ vyraz: 'S/(2v)', zprava: 'Dvojka je ve jmenovateli: obě strany jí vynásob, ne vyděl. a = 2S/v.' }] }, popis: 'obsah trojúhelníku $S$, strana $a$, výška $v$' },
  { zapis: 'S = ((a + c)v)/2', nezname: { v: [{ vyraz: '2S/a + c', zprava: 'Vyděl celým součtem a + c, dej ho do závorky: v = 2S/(a + c).' }, { vyraz: 'S/(2(a + c))', zprava: 'Dvojka je ve jmenovateli: obě strany jí vynásob, ne vyděl.' }], a: [{ vyraz: '2S/(v - c)', zprava: 'Nejdřív vyděl obě strany výškou v, teprve potom odečti c: a = 2S/v − c.' }, { vyraz: 'S/v - c', zprava: 'Dvojka je ve jmenovateli: obě strany jí nejdřív vynásob. a = 2S/v − c.' }] }, popis: 'obsah lichoběžníku $S$, základny $a$ a $c$, výška $v$' },
  { zapis: 'c = 4h + 20', nezname: { h: [{ vyraz: 'c/4 - 20', zprava: 'Nejdřív odečti 20 od obou stran, teprve pak děl čtyřmi: h = (c − 20)/4.' }, { vyraz: '(c + 20)/4', zprava: 'Když se 20 přičítá, od obou stran ho odečti.' }] }, popis: 'cena za přepravu zásilky $c$ v korunách, hmotnost $h$ v gramech' },
  { zapis: 'ρ = m/V', nezname: { V: [{ vyraz: 'ρ/m', zprava: 'Máš to obráceně. Z ρ = m/V plyne m = ρV, a tak V = m/ρ.' }, { vyraz: 'm*ρ', zprava: 'Máš to obráceně. Z ρ = m/V plyne m = ρV, a tak V = m/ρ.' }], m: [{ vyraz: 'ρ/V', zprava: 'V je ve jmenovateli: obě strany jím vynásob. m = ρV.' }] }, popis: 'hustota $ρ$, hmotnost $m$, objem $V$' },
  { zapis: 'y = kx + q', nezname: { x: [{ vyraz: 'y/k - q', zprava: 'Nejdřív odečti q od obou stran, teprve pak děl číslem k: x = (y − q)/k.' }, { vyraz: '(y + q)/k', zprava: 'Když se q přičítá, od obou stran ho odečti.' }] }, popis: 'lineární vztah: $y$ je $k$krát $x$ a ještě $q$' },
  { zapis: 'p = F/S', nezname: { S: [{ vyraz: 'p/F', zprava: 'Máš to obráceně. Z p = F/S plyne F = pS, a tak S = F/p.' }], F: [{ vyraz: 'p/S', zprava: 'S je ve jmenovateli: obě strany jím vynásob. F = pS.' }] }, popis: 'tlak $p$, síla $F$, plocha $S$' },
];

function vzorecPriklad(id: string, u: Uroven, def: VzorecDef, n: string): Priklad {
  const r = vzorecPostup(def.zapis, n);
  return priklad(id, u, {
    pokyn: `Ve vzorci je ${def.popis}. Vyjádři ze vzorce ${$(n)}.`,
    zadaniTex: r.zadaniTex,
    zobrazeniTex: r.zadaniTex,
    odpoved: { typ: 'vzorec', nezname: n, vyraz: r.vyrazText, tex: r.zaverTex, chyby: def.nezname[n].length ? def.nezname[n] : undefined },
    reseni: [{ reseni: r }],
    napoveda: `Vzorec je rovnice: s oběma stranami dělej totéž. Postupně obracej operace kolem ${n}: co se přičítá, odečti; čím se násobí, tím vyděl; čím se dělí, tím vynásob. Na konci musí být ${n} samo na jedné straně.`,
  });
}

function vzorec1(r0: Rng, id: string, u: Uroven): Priklad {
  const def = r0.vyber(VZORCE1);
  return vzorecPriklad(id, u, def, r0.vyber(Object.keys(def.nezname)));
}
function vzorec2(r0: Rng, id: string, u: Uroven): Priklad {
  const def = r0.vyber(VZORCE2);
  return vzorecPriklad(id, u, def, r0.vyber(Object.keys(def.nezname)));
}

/** Výpočet neznámé ze vzorce s čísly (Hejný: c = 4h + 20, za 140 Kč → 30 g). */
const DOSAZENI: ((r0: Rng) => { zapis: string; n: string; h: Record<string, string>; text: string; jednotka: string; vysl: number })[] = [
  (r0) => {
    const h = r0.cislo(2, 40) * 5;
    return { zapis: 'c = 4h + 20', n: 'h', h: { c: String(4 * h + 20) }, text: `Přepravní firma účtuje za zásilku cenu podle vzorce $c = 4h + 20$, kde $h$ je hmotnost zásilky v gramech a $c$ cena v korunách. Za zásilku firma účtovala ${4 * h + 20} Kč. Kolik gramů vážila?`, jednotka: 'g', vysl: h };
  },
  (r0) => {
    const a = r0.cislo(3, 20);
    const b = r0.cislo(2, 20);
    return { zapis: 'o = 2(a + b)', n: 'b', h: { o: String(2 * (a + b)), a: String(a) }, text: `Obdélník má obvod ${2 * (a + b)} cm a jednu stranu ${a} cm. Jak dlouhá je druhá strana? Použij vzorec $o = 2(a + b)$.`, jednotka: 'cm', vysl: b };
  },
  (r0) => {
    const v = r0.vyber([40, 50, 60, 80, 90, 100]);
    const t = r0.cislo(2, 6);
    return { zapis: 's = vt', n: 't', h: { s: String(v * t), v: String(v) }, text: `Auto ujelo ${v * t} km stálou rychlostí ${v} km/h. Jak dlouho jelo? Použij vzorec $s = vt$.`, jednotka: 'h', vysl: t };
  },
  (r0) => {
    const a = r0.cislo(2, 12);
    const v = r0.cislo(2, 10) * 2;
    return { zapis: 'S = (a*v)/2', n: 'v', h: { S: String((a * v) / 2), a: String(a) }, text: `Trojúhelník má obsah ${(a * v) / 2} cm² a stranu $a = ${a}$ cm. Jak dlouhá je výška na stranu $a$? Použij vzorec $S = \\frac{a \\cdot v}{2}$.`, jednotka: 'cm', vysl: v };
  },
  (r0) => {
    const a = r0.cislo(3, 12);
    const b = r0.cislo(2, 10);
    const c = r0.cislo(2, 6);
    return { zapis: 'V = abc', n: 'c', h: { V: String(a * b * c), a: String(a), b: String(b) }, text: `Akvárium tvaru kvádru má objem ${a * b * c} dm³, délku ${a} dm a šířku ${b} dm. Jak je vysoké? Použij vzorec $V = abc$.`, jednotka: 'dm', vysl: c };
  },
];

function dosazeni(r0: Rng, id: string, u: Uroven): Priklad {
  const d = r0.vyber(DOSAZENI)(r0);
  const r = vzorecPostup(d.zapis, d.n, d.h);
  r.kroky.push({ popis: `Odpověď: ${$(`${d.n} = ${r.hodnotaTex}`)} ${d.jednotka}.` });
  return priklad(id, u, {
    slovni: d.text,
    zadaniTex: r.zadaniTex,
    odpoved: { typ: 'hodnota', hodnota: r.hodnota!, tex: r.hodnotaTex! },
    jednotka: d.jednotka,
    reseni: [{ reseni: r }],
    napoveda: `Ze vzorce nejdřív vyjádři ${d.n}: obracej operace na obou stranách. Pak dosaď čísla. Můžeš také dosadit hned a vyřešit rovnici.`,
  });
}

// ---------------------------------------------------------------------------
// Úroveň 3: zlomky, desetinná čísla, kolik řešení, vzorce, slovní úlohy

/** Zlomky: (x + 1)/3 − (x − 1)/2 = 1, x/2 + x/3 = 5. */
function zlomky(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const druh = r0.cislo(0, 2);
    const m = r0.cislo(2, 5);
    const n = r0.cislo(2, 6);
    if (m === n) continue;
    let z: string;
    if (druh === 0) {
      // x/m + x/n = c: x násobek nsn
      const N = (m * n) / gcd(m, n);
      const k = N * r0.cislo(1, 3) * (r0.dalsi() < 0.2 ? -1 : 1);
      z = `x/${m} ${r0.dalsi() < 0.6 ? '+' : '-'} x/${n} = `;
      const plus = z.includes('+');
      z += String(plus ? k / m + k / n : k / m - k / n);
    } else {
      const N = (m * n) / gcd(m, n);
      const k = r0.cislo(-6, 10);
      const a = nenula(r0, -6, 6);
      const b = nenula(r0, -6, 6);
      if ((k + a) % m || (k + b) % n) continue;
      const minus = druh === 2;
      const prava = minus ? (k + a) / m - (k + b) / n : (k + a) / m + (k + b) / n;
      z = `(x ${plusMinus(a)})/${m} ${minus ? '-' : '+'} (x ${plusMinus(b)})/${n} = ${prava}`;
      if (N > 20) continue;
    }
    try {
      return rovnicePriklad(id, u, z, { napoveda: 'Nejdřív odstraň zlomky: vynásob obě strany nejmenším společným násobkem jmenovatelů. Vynásob každý člen, i ten bez zlomku. Čitatel s více členy dej do závorky.' });
    } catch {
      continue;
    }
  }
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

/** Desetinná čísla: 0,5x + 1,2 = 3. */
function desetinna(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const a = r0.cislo(1, 9);
    const k = r0.cislo(1, 12);
    const b = r0.cislo(1, 30);
    // 0,a · x + b/10 = (a·k + b)/10
    const p = a * k + b;
    const t = (n: number) => (n % 10 ? `${Math.floor(n / 10)},${n % 10}` : String(n / 10));
    const z = `0,${a}x + ${t(b)} = ${t(p)}`;
    return rovnicePriklad(id, u, z, { napoveda: 'Desetinných čísel se zbavíš, když obě strany vynásobíš číslem 10. Pak řeš jako obvykle.' });
  }
}

/** Kolik řešení má rovnice? (FEL ČVUT: a = 0, b = 0 / b ≠ 0; Hejný: 21 + 12x = 4(3x − 1) + 25.) */
const MOZNOSTI = ['Právě jedno řešení', 'Žádné řešení', 'Nekonečně mnoho řešení'];
function kolik(r0: Rng, id: string, u: Uroven): Priklad {
  const druh = r0.cislo(0, 2);
  const a = r0.cislo(2, 6);
  const b = nenula(r0, -6, 6);
  const p = r0.cislo(1, a - 1);
  let z: string;
  if (druh === 1) {
    // a(x + b) = ax + c, c ≠ ab
    const c = a * b + nenula(r0, -5, 5);
    z = `${a}(x ${plusMinus(b)}) = ${strana([[a, 1], [c, 0]])}`;
  } else if (druh === 2) {
    // a(x + b) − p·x = (a − p)x + ab, zapsané jinak
    const e = nenula(r0, -9, 9);
    z = `${a}(x ${plusMinus(b)}) ${plusMinus(e)} = ${strana([[p, 1], [a * b + e, 0]])} ${plusMinus(a - p).replace(/(\d+)$/, '$1x')}`;
  } else {
    // kořen 0: a(x + b) = (a − p)x + ab
    z = `${a}(x ${plusMinus(b)}) = ${strana([[a - p, 1], [a * b, 0]])}`;
  }
  z = z.replace(/\+ 1x/, '+ x').replace(/- 1x/, '- x');
  const r = resRovnici(z, { zkouska: druh !== 1 });
  const spravne = r.druh === 'jedno' ? 0 : r.druh === 'zadne' ? 1 : 2;
  r.zaverTex = spravne === 0 ? `\\text{${MOZNOSTI[0]}: } ${r.zaverTex}` : spravne === 1 ? `\\text{${MOZNOSTI[1]}: rovnice nemá řešení.}` : `\\text{${MOZNOSTI[2]}: řešením je každé číslo.}`;
  if (spravne === 0) r.kroky.push(zkouskaKrok(r.rovnice, r.koren!));
  return priklad(id, u, {
    pokyn: 'Kolik řešení má rovnice? Vyřeš ji.',
    zadaniTex: r.zadaniTex,
    zobrazeniTex: r.zadaniTex,
    odpoved: { typ: 'volba', moznosti: MOZNOSTI, spravne },
    reseni: [{ reseni: r }],
    napoveda: 'Uprav rovnici jako obvykle. Když se neznámá odečte, podívej se, co zbylo: pravdivá rovnost (třeba 5 = 5) znamená, že vyhovuje každé číslo; nepravdivá (třeba 5 = 3), že žádné. Pozor: x = 0 je jedno řešení, číslo nula.',
  });
}

/** Druhé mocniny, které se odečtou: (x + 3)² = x² + 15, x(x + 2) = x² + 6. */
function mocniny(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const k = r0.cislo(-6, 8);
    const a = nenula(r0, -6, 6);
    const druh = r0.cislo(0, 2);
    let z: string;
    if (druh === 0) {
      // (x + a)² = x² + q
      const q = 2 * a * k + a * a;
      z = `(x ${plusMinus(a)})^2 = ${strana([[1, 2], [q, 0]])}`;
    } else if (druh === 1) {
      // x(x + a) = x² + q
      const q = a * k;
      if (!q) continue;
      z = `x(x ${plusMinus(a)}) = ${strana([[1, 2], [q, 0]])}`;
    } else {
      // (x + a)(x − a) = x(x + b) + q
      const b = nenula(r0, -5, 5);
      const q = -a * a - b * k;
      z = `(x ${plusMinus(a)})(x ${plusMinus(-a)}) = x(x ${plusMinus(b)})${q ? ` ${plusMinus(q)}` : ''}`;
    }
    if (z.includes('+ 0')) continue;
    return rovnicePriklad(id, u, z, { napoveda: 'Roznásob závorky (nebo použij vzorce z tématu 2.51). Člen x² bude na obou stranách stejný: odečti ho a zbude lineární rovnice.' });
  }
}

interface SlovniDef {
  text: string;
  oznac: string;
  rovnice: string;
  /** výraz pro odpověď (v x) a jeho text */
  odpoved: (x: number) => number;
  odpovedTex: (x: number) => string;
  jednotka: string;
  zaver: (x: number, o: number) => string;
}

const SLOVNI: ((r0: Rng) => SlovniDef)[] = [
  // Hejný: Jarda dal o 18 gólů více než David, celkem 86
  (r0) => {
    const d = r0.cislo(5, 25);
    const x = r0.cislo(10, 40);
    return {
      text: `Jarda a David trénují střelbu na florbal. Jarda dal o ${d} gólů víc než David. Dohromady dali ${2 * x + d} gólů. Kolik gólů dal Jarda?`,
      oznac: `Počet Davidových gólů označ $x$. Jarda dal $x + ${d}$ gólů, dohromady:`,
      rovnice: `x + (x + ${d}) = ${2 * x + d}`,
      odpoved: (v) => v + d,
      odpovedTex: (v) => `${v} + ${d} = ${v + d}`,
      jednotka: 'gólů',
      zaver: (v, o) => `David dal $${v}$ gólů a Jarda $${o}$. Kontrola v zadání: $${o} - ${v} = ${d}$ a $${o} + ${v} = ${2 * v + d}$.`,
    };
  },
  // Hejný: délka obdélníku je o 4 cm větší než dvojnásobek šířky, obvod 212 cm
  (r0) => {
    const k = r0.cislo(1, 9);
    const s = r0.cislo(4, 30);
    const o = 2 * (s + 2 * s + k);
    return {
      text: `Délka obdélníku je o ${k} cm větší než dvojnásobek jeho šířky. Obvod obdélníku je ${o} cm. Jak dlouhá je délka obdélníku?`,
      oznac: `Šířku označ $x$ (v cm). Délka je $2x + ${k}$ a obvod je dvakrát součet délky a šířky:`,
      rovnice: `2(x + 2x + ${k}) = ${o}`,
      odpoved: (v) => 2 * v + k,
      odpovedTex: (v) => `2 \\cdot ${v} + ${k} = ${2 * v + k}`,
      jednotka: 'cm',
      zaver: (v, d) => `Šířka je $${v}$ cm a délka $${d}$ cm. Kontrola: $2 \\cdot (${d} + ${v}) = ${o}$.`,
    };
  },
  // Hejný: matce 48, synovi 18, za kolik let bude matka dvakrát starší
  (r0) => {
    const s = r0.cislo(6, 20);
    const z = r0.cislo(2, 15);
    const m = 2 * s + z;
    return {
      text: `Mamince je ${m} let a synovi ${s}. Za kolik let bude maminka dvakrát starší než syn?`,
      oznac: `Počet let označ $x$. Za $x$ let bude mamince $${m} + x$ a synovi $${s} + x$ let. Maminka má být dvakrát starší:`,
      rovnice: `${m} + x = 2(${s} + x)`,
      odpoved: (v) => v,
      odpovedTex: (v) => String(v),
      jednotka: 'let',
      zaver: (v) => `Za $${v}$ let bude mamince $${m + v}$ a synovi $${s + v}$ let, a opravdu $${m + v} = 2 \\cdot ${s + v}$.`,
    };
  },
  // taxi: nástupní sazba a cena za kilometr
  (r0) => {
    const n = r0.vyber([40, 45, 50, 60]);
    const c = r0.vyber([24, 26, 28, 30, 32, 35]);
    const km = r0.cislo(3, 18);
    return {
      text: `Taxi účtuje nástupní sazbu ${n} Kč a ${c} Kč za každý ujetý kilometr. Jízda stála ${n + c * km} Kč. Kolik kilometrů taxi ujelo?`,
      oznac: `Počet kilometrů označ $x$. Cena je nástupní sazba plus $${c}$ Kč za každý kilometr:`,
      rovnice: `${c}x + ${n} = ${n + c * km}`,
      odpoved: (v) => v,
      odpovedTex: (v) => String(v),
      jednotka: 'km',
      zaver: (v) => `Taxi ujelo $${v}$ km. Kontrola: $${n} + ${c} \\cdot ${v} = ${n + c * v}$ Kč.`,
    };
  },
  // tři po sobě jdoucí čísla
  (r0) => {
    const x = r0.cislo(5, 60);
    return {
      text: `Součet tří po sobě jdoucích přirozených čísel je ${3 * x + 3}. Které je největší z nich?`,
      oznac: 'Nejmenší číslo označ $x$. Další dvě jsou $x + 1$ a $x + 2$:',
      rovnice: `x + (x + 1) + (x + 2) = ${3 * x + 3}`,
      odpoved: (v) => v + 2,
      odpovedTex: (v) => `${v} + 2 = ${v + 2}`,
      jednotka: '',
      zaver: (v) => `Čísla jsou $${v}$, $${v + 1}$ a $${v + 2}$, největší je $${v + 2}$. Kontrola: $${v} + ${v + 1} + ${v + 2} = ${3 * v + 3}$.`,
    };
  },
  // Hejný: myslím si číslo, přičtu, vynásobím, odečtu, dostanu číslo zpátky
  (r0) => {
    for (;;) {
      const a = r0.cislo(2, 12);
      const b = r0.cislo(2, 4);
      const x = r0.cislo(3, 25);
      const c = b * (x + a) - x;
      if (c <= 0) continue;
      return {
        text: `Myslím si číslo. Když k němu přičtu ${a}, výsledek vynásobím ${b} a pak odečtu ${c}, dostanu zase myšlené číslo. Jaké číslo si myslím?`,
        oznac: 'Myšlené číslo označ $x$ a zapiš postup jako rovnici:',
        rovnice: `${b}(x + ${a}) - ${c} = x`,
        odpoved: (v) => v,
        odpovedTex: (v) => String(v),
        jednotka: '',
        zaver: (v) => `Myslím si číslo $${v}$. Kontrola: $(${v} + ${a}) \\cdot ${b} - ${c} = ${v}$.`,
      };
    }
  },
  // nádoba s vodou (Hejný): po odlití části vody
  (r0) => {
    for (;;) {
      const prazdna = r0.cislo(1, 4);
      const voda = r0.vyber([8, 12, 16, 20, 24]);
      const plna = prazdna + voda;
      const po = prazdna + (3 * voda) / 4;
      return {
        text: `Nádoba s vodou váží ${plna} kg. Když z ní odlijeme čtvrtinu vody, váží ${po} kg. Kolik kilogramů váží prázdná nádoba?`,
        oznac: `Hmotnost vody označ $x$ (v kg). Nádoba váží $${plna} - x$ kg. Po odlití čtvrtiny vody zbudou tři čtvrtiny:`,
        rovnice: `${plna} - x + (3x)/4 = ${po}`,
        odpoved: (v) => plna - v,
        odpovedTex: (v) => `${plna} - ${v} = ${plna - v}`,
        jednotka: 'kg',
        zaver: (v, o) => `Vody bylo $${v}$ kg a prázdná nádoba váží $${o}$ kg. Kontrola: $${o} + \\frac{3}{4} \\cdot ${v} = ${po}$.`,
      };
    }
  },
];

function slovni(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(SLOVNI)(r0);
  const r = resRovnici(s.rovnice);
  if (r.druh !== 'jedno' || r.koren!.j !== 1) throw new Error(`${id}: ${s.rovnice}`);
  const v = r.koren!.c;
  const o = s.odpoved(v);
  const kroky: Krok[] = [{ popis: s.oznac, latex: r.zadaniTex }, ...r.kroky];
  const ot = s.odpovedTex(v);
  if (ot !== String(v)) kroky.push({ popis: 'Z kořene rovnice spočítej, na co se ptá otázka:', latex: ot });
  kroky.push({ popis: `Odpověď ověř v zadání (zkouška v úloze). ${s.zaver(v, o)}` });
  return priklad(id, u, {
    slovni: s.text,
    zadaniTex: r.zadaniTex,
    odpoved: { typ: 'hodnota', hodnota: zl(o), tex: String(o) },
    jednotka: s.jednotka || undefined,
    reseni: [{ reseni: { kroky, zadaniTex: r.zadaniTex, zaverTex: ot.includes('=') ? ot : `${r.x} = ${o}` } }],
    napoveda: 'Neznámou označ to, co nevíš (třeba menší číslo). Ostatní údaje vyjádři pomocí ní a sestav rovnici podle toho, co se rovná. Po vyřešení zkontroluj, na co se úloha ptá, a ověř výsledek v zadání.',
  });
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'vahy' | 'jednaUprava' | 'dveUpravy' | 'jeKoren' | 'myslim' | 'obeStrany' | 'zavorky' | 'minusZavorka' | 'zlomkovyKoren' | 'vzorec1' | 'dosazeni' | 'zlomky' | 'desetinna' | 'kolik' | 'mocniny' | 'vzorec2' | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { vahy, jednaUprava, dveUpravy, jeKoren, myslim },
  2: { obeStrany, zavorky, minusZavorka, zlomkovyKoren, vzorec1, dosazeni },
  3: { zlomky, desetinna, kolik, mocniny, vzorec2, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['vahy', 0.25], ['jednaUprava', 0.2], ['dveUpravy', 0.25], ['jeKoren', 0.15], ['myslim', 0.15]],
  2: [['obeStrany', 0.22], ['zavorky', 0.22], ['minusZavorka', 0.14], ['zlomkovyKoren', 0.12], ['vzorec1', 0.16], ['dosazeni', 0.14]],
  3: [['zlomky', 0.2], ['desetinna', 0.1], ['kolik', 0.15], ['mocniny', 0.13], ['vzorec2', 0.17], ['slovni', 0.25]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r0 = rng(seed);
  const tt = r0.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ as TypPrikladu] ? (volby.typ as TypPrikladu) : undefined;
  if (!typ) {
    let s = 0;
    for (const [k, v] of VAHY[uroven]) {
      s += v;
      if (tt < s) {
        typ = k;
        break;
      }
    }
    typ ??= VAHY[uroven][VAHY[uroven].length - 1][0];
  }
  return TYPY[uroven][typ]!(r0, `rv${uroven}-${typ}-${seed}`, uroven);
}

export type { Odpoved };
