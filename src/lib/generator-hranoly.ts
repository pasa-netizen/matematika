// Generátor příkladů k tématu 2.22 (povrch a objem hranolů). Úrovně odpovídají metodické podpoře
// RVP ZV 2025:
//   Na začátku: rozpozná hranol, jeho podstavy a plášť (vrcholy, hrany, stěny; MAT-MAT-003-ZV9-008
//     „Rozpozná tělesa (hranol, …)“), objem z obsahu podstavy a výšky, objem trojbokého hranolu
//     s pravoúhlou podstavou, plášť jako obdélník obvod × výška, vše s celými čísly;
//   Na cestě: „Vypočítá povrch mnohostěnu.“ a „Vypočítá objem pravoúhlého hranolu.“
//     (MAT-MAT-002-ZV9-005) s podstavou trojúhelník, rovnoběžník, kosočtverec, lichoběžník
//     a šestiúhelník, desetinná čísla, různé jednotky, litry, výška z objemu;
//   Splněno: „Řeší úlohy včetně úloh z reálného světa, které zahrnují výpočet povrchu běžného
//     mnohostěnu (tzn. … trojbokého hranolu)“ a „… objemu nepravoúhlého hranolu, jsou-li dány
//     jeho rozměry.“ (stan, koryto, podkroví, příkop, bazén se šikmým dnem, tyčinka, sloupky).
// Slovní úlohy vycházejí z pracovního listu ZŠ Skýcov (stan, koryto, tyčinka, žlab, akvárium)
// a z lekce TU Trnava (natírání sloupků, výška z objemu).

import type { Krok } from './zlomky.ts';
import { delR, kratR, r, strR, texR, textR, type R } from './mocniny-deseti.ts';
import { jednotka } from './jednotky.ts';
import type { Bod } from './obsahy.ts';
import {
  jmenoHranolu,
  nUhelnik,
  obrazekZeZadani,
  objemHranoluPostup,
  obsahPodstavyPostup,
  povrchHranoluPostup,
  prvkyPostup,
  vyskaHranoluPostup,
  type ObrazekHranolu,
  type PodstavaZ,
  type Prvek,
} from './hranoly.ts';
import { konec, prectiT, type ObrazekT, type ReseniT } from './telesa.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

// ---------------------------------------------------------------------------
// Pomocné funkce

/** Číslo n/10^d jako zápis do zadání: „2,5“. */
const zd = (n: number, d = 0) => textR(r(n, 10 ** d));
const zt = (n: number, d = 0) => texR(r(n, 10 ** d));
const T = (j: string) => jednotka(j).tex;

function odpV(res: ReseniT): Odpoved {
  const j = jednotka(res.jednotka!);
  return { typ: 'velicina', hodnota: strR(res.vysl), jednotka: j.id, tex: `${texR(res.vysl)}\\ ${j.tex}` };
}
const odpT = (x: R, t: string): Odpoved => ({ typ: 'velicina', hodnota: strR(x), jednotka: t, tex: `${texR(x)}\\ \\text{${t}}` });

function priklad(id: string, u: Uroven, res: ReseniT, pokyn: string, zobrazeniTex: string, napoveda: string, obrazek?: ObrazekT): Priklad {
  return { id, uroven: u, pokyn, zadaniTex: res.zadaniTex, zobrazeniTex, odpoved: odpV(res), reseni: [{ reseni: res }], jednotka: jednotka(res.jednotka!).text, obrazekTeleso: obrazek, napoveda };
}

function cast(kroky: Krok[], zaverTex: string, vysl: R, j: string | null): ReseniT {
  return { kroky, zadaniTex: '', zaverTex, vysl, jednotka: j };
}

function slovniP(id: string, u: Uroven, text: string, casti: { nadpis?: string; reseni: ReseniT }[], napoveda: string, obrazek?: ObrazekT, odpoved?: { o: Odpoved; jednotka?: string }): Priklad {
  const posl = casti[casti.length - 1].reseni;
  return {
    id,
    uroven: u,
    slovni: text,
    zadaniTex: posl.zadaniTex,
    odpoved: odpoved?.o ?? odpV(posl),
    reseni: casti,
    jednotka: odpoved ? odpoved.jednotka : jednotka(posl.jednotka!).text,
    obrazekTeleso: obrazek,
    napoveda,
  };
}

const nahoru = (x: R) => Number((x.c + x.j - 1n) / x.j);
const kusu = (n: number, t: [string, string, string]) => `${n} ${n === 1 ? t[0] : n >= 2 && n <= 4 ? t[1] : t[2]}`;
const num = (x: R) => Number(x.c) / Number(x.j);

function vyberTyp<T extends string>(rr: Rng, vahy: [T, number][], typ?: string): T {
  if (typ && vahy.some(([k]) => k === typ)) return typ as T;
  const t = rr.dalsi();
  let s = 0;
  for (const [k, v] of vahy) {
    s += v;
    if (t < s) return k;
  }
  return vahy[vahy.length - 1][0];
}

/** Zadání výpočtu; víc údajů rozdělí na dva řádky, aby se vešly na telefon. */
const zob = (...casti: string[]) => (casti.length <= 2 ? casti.join(',\\quad ') : `\\begin{gathered} ${casti.slice(0, 2).join(',\\quad ')} \\\\ ${casti.slice(2).join(',\\quad ')} \\end{gathered}`);
const zobDvaRadky = (prvni: string[], druhy: string[]) => `\\begin{gathered} ${prvni.join(',\\quad ')} \\\\ ${druhy.join(',\\quad ')} \\end{gathered}`;

/** Údaj do zobrazení: „v_a = 4\ \text{cm}“. */
const U = (jm: string, hodnota: string, j: string) => `${jm} = ${hodnota.replace(',', '{,}')}\\ ${T(j)}`;
const TEXJM: Record<string, string> = { a: 'a', b: 'b', c: 'c', d: 'd', va: 'v_a', vl: 'v_l' };

/** Údaje podstavy do zobrazení v pořadí a, (b, c, d), výška. */
function udajePodstavy(p: PodstavaZ, j: string): string[] {
  return (['a', 'b', 'c', 'd', 'va', 'vl'] as const).filter((k) => p[k]).map((k) => U(TEXJM[k], p[k]!, j));
}

const obr = (p: PodstavaZ, v: string, j: string, volby: Parameters<typeof obrazekZeZadani>[3] = {}): ObrazekT => ({ hranol: obrazekZeZadani(p, v, j, volby).hranol });

const TROJICE: [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [9, 12, 15],
  [8, 15, 17],
  [12, 16, 20],
  [7, 24, 25],
];

/** Rovnoramenný trojúhelník z pythagorejské trojice: základna 2p, výška q, ramena r. */
function rovnoramenny(rr: Rng, k = 1): PodstavaZ {
  const [p, q, s] = rr.vyber(TROJICE.slice(0, 5));
  const [z, v] = rr.dalsi() < 0.5 ? [p, q] : [q, p];
  return { druh: 'trojuhelnik', a: String(2 * z * k), va: String(v * k), b: String(s * k), c: String(s * k) };
}

const NAP_OBJEM = 'Objem hranolu je obsah podstavy krát výška hranolu: $V = S_p \\cdot v$. Nejdřív spočítej obsah podstavy.';
const NAP_POVRCH = 'Povrch hranolu: $S = 2 \\cdot S_p + S_{pl}$. Plášť je obdélník: obvod podstavy krát výška hranolu, $S_{pl} = o \\cdot v$.';

// ---------------------------------------------------------------------------
// Na začátku

/** Pravidelný n-úhelník se spodní stranou vodorovně (do obrázku). */
function pravidelny(n: number): Bod[] {
  const body: Bod[] = [];
  const R0 = 1 / (2 * Math.sin(Math.PI / n));
  for (let i = 0; i < n; i++) {
    const u = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * i) / n;
    body.push([R0 * Math.cos(u), R0 * Math.sin(u)]);
  }
  return body;
}

function prvky(rr: Rng, id: string, u: Uroven): Priklad {
  const n = rr.vyber([3, 4, 5, 6, 8]);
  const co = rr.vyber(['vrcholy', 'hrany', 'steny'] as Prvek[]);
  const res = prvkyPostup(n, co);
  const otazka = { vrcholy: 'vrcholů', hrany: 'hran', steny: 'stěn' }[co];
  const hranol: ObrazekHranolu = { podstava: pravidelny(n), v: n >= 6 ? 1.6 : 1.3, stoji: true };
  return {
    id,
    uroven: u,
    pokyn: `Kolik ${otazka} má ${jmenoHranolu(n)} hranol? Jeho podstavou je ${nUhelnik(n)}.`,
    zadaniTex: `n = ${n}`,
    zobrazeniTex: '',
    odpoved: { typ: 'cislo', hodnota: Number(strR(res.vysl)) },
    reseni: [{ reseni: res }],
    jednotka: otazka,
    obrazekTeleso: { hranol },
    napoveda: 'Hranol má dvě shodné podstavy (n-úhelníky) a plášť z n obdélníků. Počítej vrcholy v obou podstavách, hrany v podstavách i boční hrany, stěny jsou podstavy a obdélníky pláště.',
  };
}

function objemSp(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const Sp = rr.cislo(6, 60);
  const v = rr.cislo(2, 15);
  const p: PodstavaZ = { druh: 'zadana', Sp: String(Sp) };
  const res = objemHranoluPostup(p, prectiT(String(v), j), j);
  return priklad(
    id,
    u,
    res,
    `Podstava hranolu má obsah ${Sp} ${j}² a hranol je vysoký ${v} ${j}. Vypočítej jeho objem.`,
    zob(`S_p = ${Sp}\\ ${T(`${j}2`)}`, `v = ${v}\\ ${T(j)}`, 'V = \\;?'),
    NAP_OBJEM,
    obr(p, String(v), j, { stoji: true }),
  );
}

function objemTroj(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  let a = rr.cislo(2, 10);
  let b = rr.cislo(2, 10);
  if ((a * b) % 2) b += 1;
  if (b > 12) [a, b] = [b, a];
  const v = rr.cislo(3, 15);
  const p: PodstavaZ = { druh: 'pravouhly', a: String(a), b: String(b) };
  const res = objemHranoluPostup(p, prectiT(String(v), j), j);
  return priklad(
    id,
    u,
    res,
    'Trojboký hranol má podstavu pravoúhlý trojúhelník s odvěsnami a, b. Vypočítej objem.',
    zob(U('a', String(a), j), U('b', String(b), j), U('v', String(v), j), 'V = \\;?'),
    'Pravoúhlý trojúhelník je polovina obdélníku s odvěsnami: $S_p = a \\cdot b : 2$. Pak $V = S_p \\cdot v$.',
    obr(p, String(v), j),
  );
}

function plast(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const v = rr.cislo(3, 12);
  let p: PodstavaZ;
  const t = rr.cislo(0, 2);
  if (t === 0) {
    const [a, b, c] = rr.vyber(TROJICE.slice(0, 4));
    p = { druh: 'pravouhly', a: String(a), b: String(b), c: String(c) };
  } else if (t === 1) p = { druh: 'ctverec', a: String(rr.cislo(2, 9)) };
  else p = { druh: 'obdelnik', a: String(rr.cislo(3, 10)), b: String(rr.cislo(2, 8)) };
  const res = povrchHranoluPostup(p, prectiT(String(v), j), j, { jenPlast: true, sit: obrazekZeZadani(p, String(v), j).sit });
  return priklad(
    id,
    u,
    res,
    `Vypočítej obsah pláště hranolu (bez podstav). Podstava je ${t === 0 ? 'pravoúhlý trojúhelník' : t === 1 ? 'čtverec' : 'obdélník'}.`,
    zob(...udajePodstavy(p, j), U('v', String(v), j), 'S_{pl} = \\;?'),
    'Plášť rozvinutý do roviny je obdélník. Jedna jeho strana je obvod podstavy, druhá výška hranolu: $S_{pl} = o \\cdot v$.',
    { hranol: obrazekZeZadani(p, String(v), j).hranol, sitHranolu: obrazekZeZadani(p, String(v), j).sit },
  );
}

// ---------------------------------------------------------------------------
// Na cestě

/** Podstava s desetinnými čísly nebo bez nich; jen údaje k obsahu. */
function podstavaObjem(rr: Rng): PodstavaZ {
  const des = rr.dalsi() < 0.4;
  const a = des ? zd(rr.cislo(21, 99), 1) : String(rr.cislo(3, 16));
  switch (rr.cislo(0, 3)) {
    case 0:
      return { druh: 'trojuhelnik', a, va: String(rr.cislo(2, 12)) };
    case 1:
      return { druh: 'rovnobeznik', a, va: String(rr.cislo(2, 9)) };
    case 2: {
      const aa = rr.cislo(6, 16);
      return { druh: 'lichobeznik', a: String(aa), c: String(rr.cislo(2, aa - 2)), vl: des ? zd(rr.cislo(15, 60), 1) : String(rr.cislo(2, 10)) };
    }
    default: {
      const aa = rr.cislo(4, 12);
      return { druh: 'kosoctverec', a: String(aa), va: String(rr.cislo(2, aa - 1)) };
    }
  }
}

function objem(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['mm', 'cm', 'dm', 'm']);
  const p = podstavaObjem(rr);
  const v = rr.cislo(3, 20);
  const res = objemHranoluPostup(p, prectiT(String(v), j), j);
  const nazev = { trojuhelnik: 'trojúhelník (strana a, výška k ní vₐ)', rovnobeznik: 'rovnoběžník (strana a, výška k ní vₐ)', lichobeznik: 'lichoběžník (základny a, c, výška vₗ)', kosoctverec: 'kosočtverec (strana a, výška vₐ)' }[p.druh as 'trojuhelnik'];
  return priklad(id, u, res, `Podstavou hranolu je ${nazev}. Vypočítej objem hranolu.`, zobDvaRadky(udajePodstavy(p, j), [U('v', String(v), j), 'V = \\;?']), NAP_OBJEM, obr(p, String(v), j));
}

/** Podstava se všemi stranami (k povrchu). */
function podstavaPovrch(rr: Rng): PodstavaZ {
  switch (rr.cislo(0, 5)) {
    case 0: {
      const [a, b, c] = rr.vyber(TROJICE.slice(0, 5));
      return { druh: 'pravouhly', a: String(a), b: String(b), c: String(c) };
    }
    case 1:
      return rovnoramenny(rr);
    case 2: {
      const a = rr.cislo(4, 15);
      return { druh: 'kosoctverec', a: String(a), va: String(rr.cislo(2, a - 1)) };
    }
    case 3: {
      // pravoúhlý lichoběžník: d = vₗ, b z trojice
      const [p, q, s] = rr.vyber(TROJICE.slice(0, 4));
      const c = rr.cislo(3, 12);
      return { druh: 'lichobeznik', a: String(c + p), c: String(c), vl: String(q), b: String(s), d: String(q) };
    }
    case 4: {
      // rovnoramenný lichoběžník
      const [p, q, s] = rr.vyber(TROJICE.slice(0, 3));
      const c = rr.cislo(2, 10);
      return { druh: 'lichobeznik', a: String(c + 2 * p), c: String(c), vl: String(q), b: String(s), d: String(s) };
    }
    default: {
      // pravidelný šestiúhelník: výška rovnostranného trojúhelníku zaokrouhlená na desetiny
      const a = rr.cislo(2, 10);
      return { druh: 'sestiuhelnik', a: String(a), va: zd(Math.round(a * Math.sqrt(3) * 5), 1) };
    }
  }
}

function povrch(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const p = podstavaPovrch(rr);
  const v = rr.cislo(3, 20);
  const ob = obrazekZeZadani(p, String(v), j);
  const res = povrchHranoluPostup(p, prectiT(String(v), j), j, { sit: ob.sit });
  const nazev = { pravouhly: 'pravoúhlý trojúhelník s odvěsnami a, b a přeponou c', trojuhelnik: 'rovnoramenný trojúhelník se základnou a, výškou k ní vₐ a rameny b, c', kosoctverec: 'kosočtverec se stranou a a výškou vₐ', lichobeznik: 'lichoběžník se základnami a, c, rameny b, d a výškou vₗ', sestiuhelnik: 'pravidelný šestiúhelník se stranou a; skládá se ze šesti rovnostranných trojúhelníků s výškou vₐ' }[p.druh as 'pravouhly'];
  return priklad(id, u, res, `Podstavou hranolu je ${nazev}. Vypočítej povrch hranolu.`, zobDvaRadky(udajePodstavy(p, j), [U('v', String(v), j), 'S = \\;?']), NAP_POVRCH, { hranol: ob.hranol });
}

function jednotky(rr: Rng, id: string, u: Uroven): Priklad {
  if (rr.dalsi() < 0.55) {
    // objem v litrech
    const cm = rr.dalsi() < 0.6;
    const j = cm ? 'cm' : 'dm';
    const [a, b] = cm ? [rr.cislo(2, 8) * 5, rr.cislo(2, 8) * 5] : [rr.cislo(2, 9), rr.cislo(2, 8)];
    const bb = (a * b) % 2 ? b + (cm ? 5 : 1) : b;
    const v = cm ? rr.cislo(4, 16) * 5 : rr.cislo(3, 12);
    const p: PodstavaZ = { druh: 'pravouhly', a: String(a), b: String(bb) };
    const res = objemHranoluPostup(p, prectiT(String(v), j), j, { na: 'l' });
    return priklad(
      id,
      u,
      res,
      `Nádoba tvaru trojbokého hranolu má podstavu pravoúhlý trojúhelník s odvěsnami ${a} ${j} a ${bb} ${j} a je ${v} ${j} dlouhá. Kolik litrů se do ní vejde?`,
      zob(U('a', String(a), j), U('b', String(bb), j), U('v', String(v), j), 'V = \\;?\\ \\text{l}'),
      'Spočítej objem a převeď ho na litry. Litr je krychlový decimetr: $1\\ \\text{l} = 1\\ \\text{dm}^3 = 1\\,000\\ \\text{cm}^3$.',
      obr(p, String(v), j),
    );
  }
  // podstava v cm, výška v dm nebo m
  const [jv, k] = rr.vyber([['dm', 10], ['m', 100]] as [string, number][]);
  const p = rovnoramenny(rr);
  const v = jv === 'dm' ? rr.cislo(2, 9) : rr.cislo(1, 3);
  const res = objemHranoluPostup(p, prectiT(`${v} ${jv}`, undefined), 'cm');
  return priklad(
    id,
    u,
    res,
    'Trojboký hranol má podstavu trojúhelník se stranou a a výškou k ní vₐ. Pozor na jednotky. Objem napiš v cm³.',
    zob(U('a', p.a!, 'cm'), U('v_a', p.va!, 'cm'), U('v', String(v), jv), 'V = \\;?'),
    `Nejdřív převeď výšku hranolu na centimetry: $1\\ ${T(jv)} = ${k}\\ \\text{cm}$.`,
    obr({ druh: 'trojuhelnik', a: p.a, va: p.va }, String(v * k), 'cm', { vyskaText: `v = ${v} ${jv}` }),
  );
}

function vyska(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const v = rr.cislo(2, 15);
  let p: PodstavaZ;
  if (rr.dalsi() < 0.3) p = { druh: 'zadana', Sp: String(rr.cislo(6, 80)) };
  else p = rr.dalsi() < 0.5 ? { druh: 'trojuhelnik', a: String(rr.cislo(3, 14)), va: String(rr.cislo(2, 10)) } : { druh: 'lichobeznik', a: String(rr.cislo(6, 14)), c: String(rr.cislo(2, 5)), vl: String(rr.cislo(2, 8)) };
  const Sp = num(objemHranoluPostup(p, prectiT('1', j), j).vysl);
  const V = r(Math.round(Sp * v * 100), 100);
  const res = vyskaHranoluPostup(p, { x: V, j: jednotka(`${j}3`) }, j);
  const udaje = p.druh === 'zadana' ? [`S_p = ${p.Sp}\\ ${T(`${j}2`)}`] : udajePodstavy(p, j);
  return priklad(
    id,
    u,
    res,
    `Hranol má objem V. ${p.druh === 'zadana' ? 'Obsah podstavy je Sₚ.' : p.druh === 'trojuhelnik' ? 'Podstava je trojúhelník se stranou a a výškou vₐ.' : 'Podstava je lichoběžník se základnami a, c a výškou vₗ.'} Jak vysoký je hranol?`,
    zobDvaRadky([`V = ${texR(V)}\\ ${T(`${j}3`)}`, ...udaje.slice(0, 1)], [...udaje.slice(1), 'v = \\;?']),
    'Objem je $V = S_p \\cdot v$, výšku dostaneš dělením: $v = V : S_p$. Nejdřív spočítej obsah podstavy.',
    obr(p, String(Math.max(2, Math.min(v, 12))), j, { vyskaText: 'v = ?' }),
  );
}

// ---------------------------------------------------------------------------
// Splněno: slovní úlohy

const SLOVNI: Gen[] = [
  // stan tvaru trojbokého hranolu: vzduch nebo plachta (ZŠ Skýcov)
  (rr, id, u) => {
    // čelo stanu: rovnoramenný trojúhelník (polovina základny, výška a rameno tvoří pythagorejskou trojici)
    const [z, q, s] = rr.vyber([['2,4', '1,6', '2'], ['3', '2', '2,5'], ['1,6', '1,5', '1,7'], ['2,4', '0,9', '1,5'], ['1,8', '1,2', '1,5']] as [string, string, string][]);
    const pz: PodstavaZ = { druh: 'trojuhelnik', a: z, va: q, b: s, c: s };
    const L = rr.vyber([2, 2.5, 3, 3.5]);
    const Ls = zd(L * 10, 1);
    const vzduch = rr.dalsi() < 0.5;
    const res = vzduch ? objemHranoluPostup(pz, prectiT(Ls, 'm'), 'm') : povrchHranoluPostup(pz, prectiT(Ls, 'm'), 'm', { sit: obrazekZeZadani(pz, Ls, 'm').sit });
    return slovniP(
      id,
      u,
      `Stan má tvar trojbokého hranolu. Vchod je rovnoramenný trojúhelník: dole je široký ${z} m, vysoký ${q} m a obě šikmé strany mají ${s} m. Stan je ${Ls} m dlouhý. ${vzduch ? 'Kolik m³ vzduchu je ve stanu?' : 'Kolik m² látky je na celý stan i s podlahou?'}`,
      [{ nadpis: vzduch ? 'Podstavou hranolu je trojúhelník vchodu, výškou hranolu je délka stanu. Hledáme objem.' : 'Látka pokryje obě trojúhelníková čela, dvě šikmé stěny i podlahu: celý povrch hranolu.', reseni: res }],
      vzduch ? 'Obsah trojúhelníku vchodu vynásob délkou stanu.' : 'Povrch je $2 \\cdot S_p + S_{pl}$, plášť je obvod trojúhelníku krát délka stanu.',
      obr(pz, Ls, 'm'),
    );
  },
  // koryto nebo žlab s pravoúhlým průřezem, litry (ZŠ Skýcov)
  (rr, id, u) => {
    const [a, b] = rr.vyber([[30, 40], [40, 30], [20, 30], [30, 20], [40, 60], [50, 30]] as [number, number][]);
    const L = rr.vyber([1, 1.5, 2, 2.5, 3, 4]);
    const pz: PodstavaZ = { druh: 'pravouhly', a: String(a), b: String(b) };
    const res = objemHranoluPostup(pz, prectiT(`${zd(L * 10, 1)} m`, undefined), 'cm', { na: 'l' });
    return slovniP(
      id,
      u,
      `Žlab na krmení má tvar trojbokého hranolu. Jeho průřez je pravoúhlý trojúhelník s odvěsnami ${a} cm a ${b} cm, žlab je ${zd(L * 10, 1)} m dlouhý. Kolik litrů krmení se do žlabu vejde?`,
      [{ nadpis: 'Průřez je podstava hranolu, délka žlabu je výška hranolu. Délku převedeme na centimetry a objem na litry.', reseni: res }],
      'Délku převeď na centimetry. Obsah trojúhelníku vynásob délkou a výsledek v cm³ převeď na litry: $1\\ \\text{l} = 1\\,000\\ \\text{cm}^3$.',
      obr(pz, String(L * 100), 'cm', { vyskaText: `v = ${zd(L * 10, 1)} m` }),
    );
  },
  // podkroví: objem vzduchu pod střechou
  (rr, id, u) => {
    const sirka = rr.vyber([6, 8, 9, 10, 12]);
    const vys = rr.vyber([3, 4, 4.5, 5, 6]);
    const delka = rr.cislo(8, 16);
    const pz: PodstavaZ = { druh: 'trojuhelnik', a: String(sirka), va: zd(vys * 10, 1) };
    const res = objemHranoluPostup(pz, prectiT(String(delka), 'm'), 'm');
    return slovniP(
      id,
      u,
      `Půda domu má tvar trojbokého hranolu. Štít domu je trojúhelník široký ${sirka} m a vysoký ${zd(vys * 10, 1)} m, dům je ${delka} m dlouhý. Kolik m³ vzduchu je na půdě?`,
      [{ nadpis: 'Štít je podstava hranolu, délka domu je výška hranolu.', reseni: res }],
      'Obsah trojúhelníku štítu ($a \\cdot v_a : 2$) vynásob délkou domu.',
      obr(pz, String(delka), 'm'),
    );
  },
  // příkop s lichoběžníkovým průřezem: zemina a nákladní auta
  (rr, id, u) => {
    const dno = rr.vyber([0.4, 0.5, 0.6, 0.8, 1]);
    const horni = dno + rr.vyber([0.6, 0.8, 1, 1.2]);
    const hloubka = rr.vyber([0.5, 0.6, 0.8, 1]);
    const delka = rr.vyber([20, 25, 40, 50, 60, 80, 100]);
    const auto = rr.vyber([5, 6, 8, 10]);
    const pz: PodstavaZ = { druh: 'lichobeznik', a: zd(Math.round(horni * 10), 1), c: zd(Math.round(dno * 10), 1), vl: zd(Math.round(hloubka * 10), 1) };
    const res = objemHranoluPostup(pz, prectiT(String(delka), 'm'), 'm');
    const n = nahoru(delR(res.vysl, r(auto)));
    const druha = cast(
      [{ popis: `Jedno auto odveze ${auto} m³. Počet jízd zaokrouhli nahoru, aby nic nezůstalo:`, latex: `${texR(res.vysl)} : ${auto} ${konec(delR(res.vysl, r(auto))).tex}` }],
      `\\text{${kusu(n, ['jízda', 'jízdy', 'jízd'])}}`,
      r(n),
      null,
    );
    return slovniP(
      id,
      u,
      `Kopáči vyhloubili příkop dlouhý ${delka} m. Jeho průřez je lichoběžník: nahoře je příkop široký ${zd(Math.round(horni * 10), 1)} m, na dně ${zd(Math.round(dno * 10), 1)} m a je ${zd(Math.round(hloubka * 10), 1)} m hluboký. Kolik jízd musí udělat auto, které najednou odveze ${auto} m³ zeminy?`,
      [
        { nadpis: 'Vykopaná zemina má tvar hranolu: podstavou je lichoběžník průřezu, výškou délka příkopu.', reseni: res },
        { nadpis: 'Pak počet jízd.', reseni: druha },
      ],
      'Obsah lichoběžníku $(a + c) \\cdot v_l : 2$ vynásob délkou příkopu. Objem vyděl tím, co odveze jedno auto, a zaokrouhli nahoru.',
      obr(pz, String(delka), 'm', { otoc: 2 }),
      { o: { typ: 'cislo', hodnota: n }, jednotka: 'jízd' },
    );
  },
  // bazén se šikmým dnem: průřez je pravoúhlý lichoběžník, objem v hektolitrech a doba napouštění
  (rr, id, u) => {
    const melko = rr.vyber([0.8, 1, 1.2]);
    const hluboko = melko + rr.vyber([0.6, 0.8, 1]);
    const delka = rr.vyber([10, 12, 15, 20, 25]);
    const sirka = rr.vyber([4, 5, 6, 8]);
    // pravoúhlý lichoběžník: rameno d (hladina) je kolmé na obě hloubky
    const pz: PodstavaZ = { druh: 'lichobeznik', a: zd(Math.round(hluboko * 10), 1), c: zd(Math.round(melko * 10), 1), vl: String(delka), d: String(delka) };
    const res = objemHranoluPostup(pz, prectiT(String(sirka), 'm'), 'm', { na: 'hl' });
    const hl = res.vysl;
    const moznosti = [10, 20, 25, 40, 50].filter((x) => delR(hl, r(x)).j === 1n);
    const q = rr.vyber(moznosti.length ? moznosti : [10]);
    const min = delR(hl, r(q));
    const druha = cast([{ popis: `Každou minutu přiteče ${q} hl. Počet minut zjistíš dělením:`, latex: `${texR(hl)} : ${q} = ${texR(min)}` }], `${texR(hl)} : ${q} = ${texR(min)}\\ \\text{min}`, min, null);
    return slovniP(
      id,
      u,
      `Bazén je ${delka} m dlouhý a ${sirka} m široký. Dno je šikmé: na jednom konci je bazén hluboký ${zd(Math.round(melko * 10), 1)} m, na druhém ${zd(Math.round(hluboko * 10), 1)} m. Za kolik minut se bazén napustí, když každou minutu přiteče ${q} hl vody?`,
      [
        { nadpis: 'Boční stěna bazénu je lichoběžník: rovnoběžné strany jsou obě hloubky, jeho výška je délka bazénu. Ten lichoběžník je podstava hranolu, výškou hranolu je šířka bazénu. Objem převedeme na hektolitry.', reseni: res },
        { nadpis: 'Pak doba napouštění.', reseni: druha },
      ],
      'Obsah lichoběžníku: (mělčí hloubka + hlubší hloubka) · délka : 2. Vynásob šířkou bazénu a převeď na hektolitry ($1\\ \\text{m}^3 = 10\\ \\text{hl}$).',
      obr(pz, String(sirka), 'm', { otoc: 3, vyskaText: `${sirka} m` }),
      { o: odpT(min, 'min'), jednotka: 'min' },
    );
  },
  // čokoládová tyčinka: balicí papír (ZŠ Skýcov)
  (rr, id, u) => {
    const k = rr.vyber([1, 2]);
    const pz = rovnoramenny(rr, 1);
    const pz2: PodstavaZ = { druh: 'trojuhelnik', a: zd(Number(pz.a) * k * 5, 1), va: zd(Number(pz.va) * k * 5, 1), b: zd(Number(pz.b) * k * 5, 1), c: zd(Number(pz.c) * k * 5, 1) };
    const L = rr.vyber([15, 20, 21, 24, 25]);
    const ob = obrazekZeZadani(pz2, String(L), 'cm');
    const res = povrchHranoluPostup(pz2, prectiT(String(L), 'cm'), 'cm', { sit: ob.sit });
    return slovniP(
      id,
      u,
      `Čokoládová tyčinka má tvar trojbokého hranolu, dlouhého ${L} cm. Její čelo je rovnoramenný trojúhelník se základnou ${pz2.a} cm, výškou ${pz2.va} cm a rameny ${pz2.b} cm. Kolik cm² papíru je potřeba na zabalení tyčinky, když nepočítáme s přesahy?`,
      [{ nadpis: 'Papír pokryje obě trojúhelníková čela a tři obdélníkové stěny: celý povrch hranolu.', reseni: res }],
      NAP_POVRCH,
      { hranol: ob.hranol },
    );
  },
  // natírání sloupků (TU Trnava): čtvercová podstava, spodní podstava se nenatírá
  (rr, id, u) => {
    const a = rr.vyber([10, 12, 15, 16, 20]);
    const v = rr.vyber([100, 120, 150, 180, 200]);
    const kusy = rr.cislo(6, 20);
    const pz: PodstavaZ = { druh: 'ctverec', a: String(a) };
    const ob = obrazekZeZadani(pz, String(v), 'cm', { stoji: true, otevreno: 'podstava' });
    const res = povrchHranoluPostup(pz, prectiT(String(v), 'cm'), 'cm', { otevreno: 'podstava', na: 'm2', sit: ob.sit });
    const S1 = res.vysl;
    const celk = kratR(S1, r(kusy));
    const druha = cast([{ popis: `Sloupků je ${kusy}:`, latex: `${kusy} \\cdot ${texR(S1)} = ${texR(celk)}` }], `${kusy} \\cdot ${texR(S1)} = ${texR(celk)}\\ \\text{m}^2`, celk, 'm2');
    return slovniP(
      id,
      u,
      `Plot má ${kusy} dřevěných sloupků tvaru pravidelného čtyřbokého hranolu. Podstava je čtverec se stranou ${a} cm, sloupek je ${v} cm vysoký. Natírají se boční stěny a horní podstava, spodní podstava je v zemi. Kolik m² se natře na všech sloupcích dohromady?`,
      [
        { nadpis: 'Jeden sloupek: horní podstava a plášť, spodní podstava se nenatírá. Výsledek převedeme na m² ($1\\ \\text{m}^2 = 10\\,000\\ \\text{cm}^2$).', reseni: res },
        { nadpis: 'Pak všechny sloupky.', reseni: druha },
      ],
      'Jeden sloupek: $S_p + o \\cdot v$ (jen jedna podstava). Převeď na m² a vynásob počtem sloupků.',
      { hranol: ob.hranol },
    );
  },
  // akvárium tvaru trojbokého hranolu: jak je dlouhé (výška z objemu)
  (rr, id, u) => {
    const [a, b] = rr.vyber([[30, 40], [40, 30], [20, 30], [40, 50], [30, 50]] as [number, number][]);
    const L = rr.cislo(3, 8) * 10;
    const pz: PodstavaZ = { druh: 'pravouhly', a: String(a), b: String(b) };
    const litry = r((a * b * L) / 2, 1000);
    const res = vyskaHranoluPostup(pz, { x: litry, j: jednotka('l') }, 'cm');
    return slovniP(
      id,
      u,
      `Rohové akvárium má tvar trojbokého hranolu. Jeho podstava je pravoúhlý trojúhelník s odvěsnami ${a} cm a ${b} cm a vejde se do něj ${textR(litry)} litrů vody. Jak vysoké je akvárium?`,
      [{ nadpis: 'Akvárium stojí na trojúhelníkové podstavě. Známe objem a podstavu, hledáme výšku. Litr je krychlový decimetr, $1\\ \\text{l} = 1\\,000\\ \\text{cm}^3$.', reseni: res }],
      'Objem převeď na cm³ a vyděl obsahem podstavy ($a \\cdot b : 2$).',
      obr(pz, String(L), 'cm', { stoji: true, otevreno: 'podstava', vyskaText: 'v = ?' }),
    );
  },
];
const slovni: Gen = (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u);

/** Obsah podstavy z objemu: násep, sloup (TU Trnava, výška z objemu). */
function zpetSlovni(rr: Rng, id: string, u: Uroven): Priklad {
  const v = rr.cislo(3, 12);
  const Sp = rr.cislo(2, 15) * 5;
  const V = Sp * v;
  const res = obsahPodstavyPostup({ x: r(V), j: jednotka('cm3') }, { x: r(v), j: jednotka('cm') });
  return slovniP(
    id,
    u,
    `Mýdlo má tvar hranolu vysokého ${v} cm a jeho objem je ${V} cm³. Jaký obsah má jeho podstava?`,
    [{ reseni: res }],
    'Objem je obsah podstavy krát výška. Obsah podstavy dostaneš dělením: $S_p = V : v$.',
    { hranol: { podstava: [[0, 0], [1.4, 0], [1.6, 0.6], [0.8, 1], [-0.1, 0.6]], v: 0.9, stoji: true, vyska: `v = ${v} cm`, obsah: 'S_p = ?' } },
  );
}

// ---------------------------------------------------------------------------
// Typy a úrovně

type Tabulka = Record<Uroven, [string, number, Gen][]>;

const TAB: Tabulka = {
  1: [
    ['prvky', 0.25, prvky],
    ['objemSp', 0.25, objemSp],
    ['objemTroj', 0.3, objemTroj],
    ['plast', 0.2, plast],
  ],
  2: [
    ['objem', 0.3, objem],
    ['povrch', 0.35, povrch],
    ['jednotky', 0.15, jednotky],
    ['vyska', 0.2, vyska],
  ],
  3: [
    ['zpet', 0.1, zpetSlovni],
    ['slovni', 0.9, slovni],
  ],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed);
  rr.dalsi();
  const typ = vyberTyp(rr, TAB[uroven].map(([k, v]) => [k, v] as [string, number]), volby.typ);
  const g = TAB[uroven].find(([k]) => k === typ)![2];
  return g(rr, `hr${uroven}-${typ}-${seed}`, uroven);
}

/** Pro testy: typy podle úrovní. */
export const TYPY = Object.fromEntries(Object.entries(TAB).map(([u, t]) => [u, t.map(([k]) => k)]));
export const POCET_SLOVNICH = SLOVNI.length;
