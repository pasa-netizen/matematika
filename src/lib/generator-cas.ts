// Generátor příkladů k tématu 2.17: čas, převody jednotek, jízdní řády, časová pásma.
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-002-ZV9-006):
//   Na začátku „Řeší reálné problémy s časovými plány (např. rozvrhy, jízdní řády, itineráře).“
//   Na cestě   „Převádí mezi sousedními jednotkami času“
//   Splněno    „Řeší úlohy včetně úloh z reálného světa, které zahrnují časová pásma.“, „… převody
//              mezi roky, měsíci, týdny, dny, hodinami, částmi hodin, minutami a sekundami.“
// Na webu:
//   1 = Na začátku – jízdní řád (jak dlouho pojedu, kterým vlakem, zpoždění), doba mezi dvěma
//       časy, čas plus a minus doba, rozvrh hodin
//   2 = Na cestě   – převody mezi sousedními jednotkami (rok, měsíc, týden, den, h, min, s), části
//       hodiny (čtvrt, půl, desetina), složený údaj na jednu jednotku a rozklad dělením se zbytkem
//   3 = Splněno    – časová pásma, desetinné hodiny, převody přes víc jednotek, počet dní mezi daty
//       a přestupný rok, čas přes půlnoc a slovní úlohy (lety s časovými pásmy, přestupy)

import {
  dobaPostup,
  dnyPostup,
  jednotkaC,
  MESTA,
  MESICE_2,
  pasmoPostup,
  posunPostup,
  prestupnyPostup,
  prevodPostupC,
  rozlozPostupC,
  texCas,
  texDoba,
  texUC,
  textCas,
  textCasDen,
  texCasDen,
  textDatumSlovy,
  textDoba,
  textUC,
  textUTC,
  hodnotaC,
  dniVMesici,
  type Datum,
  type JednotkaC,
  type JizdniRadZadani,
  type Misto,
  type ReseniC,
  type UdajC,
} from './cas.ts';
import { kratR, r, strR, zalom, type R } from './mocniny-deseti.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import type { Krok } from './zlomky.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

const J = jednotkaC;
const k = (popis: string, latex?: string): Krok => (latex ? { popis, latex: zalom(latex, 18) } : { popis });

/** Odpověď: denní doba. */
const odpCas = (min: number): Odpoved => ({ typ: 'cas', min, tex: texCas(min) });
/** Odpověď: doba v h a min (zadaná v minutách). */
const odpDoba = (min: number): Odpoved => ({ typ: 'doba', hodnota: String(min * 60), jednotky: ['h', 'min'], tex: texDoba(min) });
/** Odpověď: údaj v jedné jednotce. */
const odpUdaj = (x: R, j: JednotkaC): Odpoved => ({ typ: 'doba', hodnota: strR(kratR(x, j.f)), jednotky: [j.id], tex: texUC({ x, j }) });
/** Odpověď: rozklad na víc jednotek. */
const odpRozklad = (c: UdajC[], js: JednotkaC[]): Odpoved => ({ typ: 'doba', hodnota: strR(hodnotaC(c)), jednotky: js.map((j) => j.id), tex: c.map(texUC).join('\\ ') });

const NAP_DOBA = 'Počítej po skocích: od prvního času do nejbližší celé hodiny, pak celé hodiny, pak zbylé minuty. Skoky sečti. Kde je minut 60 a víc, udělej z nich hodinu.';
const NAP_POSUN = 'Přičti (odečti) zvlášť hodiny a zvlášť minuty. Když minut vyjde 60 a víc, 60 min je 1 h. Když jich je málo na odečtení, rozměň jednu hodinu na 60 min.';
const NAP_PREVOD = '1 rok = 12 měsíců, 1 týden = 7 dní, 1 den = 24 h, 1 h = 60 min, 1 min = 60 s. Na menší jednotku násobíš, na větší dělíš.';
const NAP_ROZLOZ = 'Vyděl se zbytkem: 155 min : 60 = 2 (zb. 35), tedy 2 h 35 min. U víc jednotek pokračuj s podílem.';

/** Náhodný čas v rozmezí (minuty od půlnoci), zarovnaný na krok. */
const nahodnyCas = (r0: Rng, od: number, do_: number, krok = 5) => od + r0.cislo(0, Math.floor((do_ - od) / krok)) * krok;

// ---------------------------------------------------------------------------
// Úroveň 1: jízdní řády, doba, posun, rozvrh

const TRATE: { nadpis: string; stanice: string[] }[] = [
  { nadpis: 'Praha – Kolín – Pardubice', stanice: ['Praha hl. n.', 'Praha-Libeň', 'Český Brod', 'Kolín', 'Přelouč', 'Pardubice hl. n.'] },
  { nadpis: 'Brno – Blansko – Česká Třebová', stanice: ['Brno hl. n.', 'Adamov', 'Blansko', 'Letovice', 'Svitavy', 'Česká Třebová'] },
  { nadpis: 'Plzeň – Domažlice', stanice: ['Plzeň hl. n.', 'Přeštice', 'Staňkov', 'Domažlice', 'Česká Kubice'] },
  { nadpis: 'Olomouc – Šumperk', stanice: ['Olomouc hl. n.', 'Štěpánov', 'Litovel', 'Mohelnice', 'Zábřeh na Moravě', 'Šumperk'] },
  { nadpis: 'Ostrava – Frýdek-Místek', stanice: ['Ostrava hl. n.', 'Ostrava-Kunčice', 'Paskov', 'Frýdek-Místek', 'Frýdlant n. O.'] },
];

/** Smyšlený jízdní řád: 3 spoje, rychlík některé stanice projíždí. */
function jizdniRad(r0: Rng): JizdniRadZadani {
  const t = r0.vyber(TRATE);
  const n = t.stanice.length;
  const useky = Array.from({ length: n - 1 }, () => r0.cislo(6, 24));
  let odjezd = nahodnyCas(r0, 300, 900, 1);
  const spoje: JizdniRadZadani['spoje'] = [];
  for (let s = 0; s < 3; s++) {
    const rychlik = s === 1;
    const casy: (number | null)[] = [odjezd];
    let t0 = odjezd;
    for (let i = 1; i < n; i++) {
      t0 += rychlik ? Math.max(4, Math.round(useky[i - 1] * 0.8)) : useky[i - 1] + 1;
      casy.push(rychlik && i < n - 1 && i % 2 === 1 ? null : t0);
    }
    spoje.push({ nazev: `${rychlik ? 'R' : 'Os'} ${r0.cislo(1, 9)}${r0.cislo(100, 999)}`, casy });
    odjezd += r0.cislo(40, 95);
  }
  return { nadpis: t.nadpis, stanice: t.stanice, spoje };
}

/** Dvě stanice, ve kterých spoj zastavuje (A dřív než B). */
function dveStanice(r0: Rng, casy: (number | null)[]): [number, number] {
  const staví = casy.map((c, i) => (c === null ? -1 : i)).filter((i) => i >= 0);
  const a = r0.cislo(0, staví.length - 2);
  const b = r0.cislo(a + 1, staví.length - 1);
  return [staví[a], staví[b]];
}

function jizdniRadPriklad(r0: Rng, id: string, u: Uroven): Priklad {
  const jr = jizdniRad(r0);
  const druh = r0.vyber(['doba', 'doba', 'nejpozdeji', 'zpozdeni']);
  if (druh === 'nejpozdeji') {
    // kterým nejpozdějším spojem musím jet, abych byl v B do limitu
    const ostatni = jr.spoje.map((s) => s.casy);
    const [a, b] = dveStanice(r0, ostatni[0]);
    const kandidati = jr.spoje.map((s, i) => ({ i, odj: s.casy[a], prij: s.casy[b] })).filter((x) => x.odj !== null && x.prij !== null) as { i: number; odj: number; prij: number }[];
    const cil = kandidati[r0.cislo(0, kandidati.length - 2)];
    const dalsi = kandidati.find((x) => x.prij > cil.prij)!;
    const limit = cil.prij + r0.cislo(1, Math.max(1, Math.min(25, dalsi.prij - cil.prij - 1)));
    const stihnou = kandidati.filter((x) => x.prij <= limit);
    const res: ReseniC = {
      zadaniTex: `\\text{do ${textCas(limit)}}`,
      kroky: [
        k(`V řádku ${jr.stanice[b]} najdi příjezdy spojů, které staví ve stanici ${jr.stanice[a]} i ${jr.stanice[b]}: ${kandidati.map((x) => `${jr.spoje[x.i].nazev} v ${textCas(x.prij)}`).join(', ')}.`),
        k(
          `${stihnou.length === 1 ? `Do ${textCas(limit)} stihne přijet jen ${jr.spoje[cil.i].nazev} (příjezd ${textCas(cil.prij)}).` : `Do ${textCas(limit)} stihnou přijet ${stihnou.map((x) => jr.spoje[x.i].nazev).join(' a ')}. Nejpozdější z nich je ${jr.spoje[cil.i].nazev} (příjezd ${textCas(cil.prij)}).`} ${jr.spoje[dalsi.i].nazev} přijede až v ${textCas(dalsi.prij)}, to je pozdě.`,
        ),
        k(`V řádku ${jr.stanice[a]} najdi odjezd spoje ${jr.spoje[cil.i].nazev}: ${textCas(cil.odj)}.`),
      ],
      zaverTex: `\\text{odjezd v ${textCas(cil.odj)}}`,
    };
    return {
      id,
      uroven: u,
      slovni: `Potřebuješ být ve stanici ${jr.stanice[b]} nejpozději v ${textCas(limit)}. V kolik hodin odjíždí ze stanice ${jr.stanice[a]} nejpozdější spoj, kterým to stihneš?`,
      zadaniTex: res.zadaniTex,
      odpoved: odpCas(cil.odj),
      reseni: [{ nadpis: 'V jízdním řádu jsou stanice v řádcích a spoje ve sloupcích. Svislá čára | znamená, že spoj ve stanici nestaví.', reseni: res }],
      jizdniRad: jr,
      napoveda: `Podívej se do řádku ${jr.stanice[b]}: který spoj tam přijede nejpozději, ale ještě do ${textCas(limit)}? Pak najdi jeho odjezd v řádku ${jr.stanice[a]}.`,
    };
  }
  const s = r0.cislo(0, 2);
  const spoj = jr.spoje[s];
  const [a, b] = dveStanice(r0, spoj.casy);
  const odj = spoj.casy[a]!;
  const prij = spoj.casy[b]!;
  if (druh === 'zpozdeni') {
    const z = r0.vyber([5, 8, 10, 12, 15, 20, 25, 35, 45, 50]);
    const p = posunPostup(prij, '+', z);
    return {
      id,
      uroven: u,
      slovni: `Spoj ${spoj.nazev} má zpoždění ${z} min. V kolik hodin přijede do stanice ${jr.stanice[b]}?`,
      zadaniTex: p.zadaniTex,
      odpoved: odpCas(p.minut!),
      reseni: [{ nadpis: `Podle jízdního řádu přijede ${spoj.nazev} do stanice ${jr.stanice[b]} v ${textCas(prij)}. K tomu přičti zpoždění.`, reseni: p }],
      jizdniRad: jr,
      napoveda: `Najdi příjezd spoje ${spoj.nazev} v řádku ${jr.stanice[b]} a přičti ${z} min.`,
    };
  }
  const d = dobaPostup(odj, prij);
  return {
    id,
    uroven: u,
    slovni: `Jedeš spojem ${spoj.nazev} ze stanice ${jr.stanice[a]} do stanice ${jr.stanice[b]}. Jak dlouho pojedeš?`,
    zadaniTex: d.zadaniTex,
    odpoved: odpDoba(d.minut!),
    reseni: [{ nadpis: `Ve sloupci ${spoj.nazev} najdi odjezd ze stanice ${jr.stanice[a]} (${textCas(odj)}) a příjezd do stanice ${jr.stanice[b]} (${textCas(prij)}).`, reseni: d }],
    jizdniRad: jr,
    napoveda: `Najdi ve sloupci ${spoj.nazev} oba časy. ${NAP_DOBA}`,
  };
}

function dobaPriklad(r0: Rng, id: string, u: Uroven, pulnoc = false): Priklad {
  let od: number;
  let do_: number;
  if (pulnoc) {
    od = nahodnyCas(r0, 19 * 60, 23 * 60 + 55);
    do_ = nahodnyCas(r0, 0, 9 * 60);
  } else {
    od = nahodnyCas(r0, 5 * 60, 17 * 60);
    do_ = od + r0.cislo(4, 9 * 12) * 5;
    if (do_ % 60 === od % 60 && r0.dalsi() < 0.7) do_ += 5 * r0.cislo(1, 5);
    if (do_ > 23 * 60 + 55) do_ = 23 * 60 + 55;
  }
  const d = dobaPostup(od, do_);
  return {
    id,
    uroven: u,
    pokyn: 'Kolik času uplyne? Odpověď zapiš v hodinách a minutách.',
    zadaniTex: d.zadaniTex,
    zobrazeniTex: d.zadaniTex,
    odpoved: odpDoba(d.minut!),
    reseni: [{ reseni: d }],
    napoveda: pulnoc ? `Rozděl to na dvě části: do půlnoci (24.00) a od půlnoci (0.00). ${NAP_DOBA}` : NAP_DOBA,
  };
}

function posunPriklad(r0: Rng, id: string, u: Uroven, pulnoc = false): Priklad {
  const op = r0.dalsi() < 0.65 ? '+' : '-';
  let cas: number;
  let o: number;
  if (pulnoc) {
    cas = op === '+' ? nahodnyCas(r0, 20 * 60, 23 * 60 + 55) : nahodnyCas(r0, 0, 3 * 60);
    o = r0.cislo(3, 9) * 60 + r0.vyber([0, 15, 20, 25, 35, 40, 45, 50]);
  } else {
    cas = nahodnyCas(r0, 6 * 60, 18 * 60);
    o = r0.cislo(0, 4) * 60 + r0.cislo(1, 11) * 5;
    if (op === '-' && o > cas) o = cas - 30;
    if (op === '+' && cas + o >= 1440) o = 1439 - cas;
  }
  const p = posunPostup(cas, op, o);
  return {
    id,
    uroven: u,
    pokyn: op === '+' ? 'Kolik bude hodin? Napiš čas, třeba 17.25.' : 'Kolik bylo hodin? Napiš čas, třeba 7.05.',
    zadaniTex: p.zadaniTex,
    odpoved: odpCas(p.minut!),
    reseni: [{ reseni: p }],
    napoveda: pulnoc ? `${NAP_POSUN} Přes půlnoc: od 24 h odečti celý den.` : NAP_POSUN,
  };
}

function rozvrhPriklad(r0: Rng, id: string, u: Uroven): Priklad {
  const zac = r0.vyber([7 * 60 + 45, 7 * 60 + 50, 8 * 60, 8 * 60 + 5, 8 * 60 + 10]);
  const hod = 45;
  const male = r0.vyber([5, 10]);
  const velka = r0.vyber([15, 20, 25]);
  const n = r0.cislo(3, 6);
  const prestavky = Array.from({ length: n - 1 }, (_, i) => (i === 1 ? velka : male));
  const vyuka = n * hod;
  const pr = prestavky.reduce((a, b) => a + b, 0);
  const celkem = vyuka + pr;
  const p = posunPostup(zac, '+', celkem);
  const res: ReseniC = {
    zadaniTex: p.zadaniTex,
    kroky: [
      k(`${n} vyučovacích hodin po ${hod} min:`, `${n} \\cdot ${hod} = ${vyuka}`),
      k(`Mezi nimi je ${n - 1} ${n - 1 <= 4 ? 'přestávky' : 'přestávek'}, po druhé hodině ta velká:`, `${prestavky.join(' + ')} = ${pr}`),
      k('Celkem od začátku první hodiny do konce poslední:', `${vyuka} + ${pr} = ${celkem}\\ \\text{min} = ${texDoba(celkem)}`),
      ...p.kroky,
    ],
    zaverTex: p.zaverTex,
    minut: p.minut,
  };
  return {
    id,
    uroven: u,
    slovni: `Vyučování začíná v ${textCas(zac)}. Vyučovací hodina trvá ${hod} minut, přestávky ${male} minut, jen po 2. hodině je velká přestávka ${velka} minut. V kolik hodin skončí ${n}. hodina?`,
    zadaniTex: res.zadaniTex,
    odpoved: odpCas(p.minut!),
    reseni: [{ nadpis: 'Sečti délku všech hodin a přestávek a přičti ji k začátku vyučování.', reseni: res }],
    napoveda: `Sečti ${n} hodin po ${hod} min a ${n - 1} přestávek mezi nimi. Pak výsledek přičti k ${textCas(zac)}.`,
  };
}

// ---------------------------------------------------------------------------
// Úroveň 2: převody

function prevodPriklad(id: string, u: Uroven, c: UdajC[], na: JednotkaC, napoveda = NAP_PREVOD): Priklad {
  const res = prevodPostupC(c, na);
  return {
    id,
    uroven: u,
    pokyn: 'Převeď.',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `${res.zadaniTex} = \\;?\\ \\text{${na.zn ?? na.tvary![2]}}`,
    odpoved: odpUdaj(res.vysl!, na),
    reseni: [{ reseni: res }],
    napoveda,
  };
}

function rozlozPriklad(id: string, u: Uroven, c: UdajC[], js: JednotkaC[], napoveda = NAP_ROZLOZ): Priklad {
  const res = rozlozPostupC(c, js);
  return {
    id,
    uroven: u,
    pokyn: `Zapiš v ${js.map((j) => j.zn ?? j.kolik).join(' a ')}.`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `${res.zadaniTex} = \\;?`,
    odpoved: odpRozklad(res.rozklad!, js),
    reseni: [{ reseni: res }],
    napoveda,
  };
}

const ud = (x: R | number, id: string, zlomkem = false): UdajC => ({ x: typeof x === 'number' ? r(x) : x, j: J(id), zlomkem });

/** Sousední jednotky [větší, menší, převodní číslo]. */
const SOUSEDNI: [string, string, number][] = [
  ['h', 'min', 60],
  ['h', 'min', 60],
  ['min', 's', 60],
  ['min', 's', 60],
  ['den', 'h', 24],
  ['tyden', 'den', 7],
  ['rok', 'mesic', 12],
];

function prevod2(r0: Rng, id: string, u: Uroven): Priklad {
  const [v, m, kk] = r0.vyber(SOUSEDNI);
  if (r0.dalsi() < 0.55) {
    // dolů: násobení, i polovina
    const x = r0.dalsi() < 0.25 ? r(r0.cislo(1, 6) * 2 + 1, 2) : r(r0.cislo(2, 12));
    return prevodPriklad(id, u, [ud(x, v)], J(m));
  }
  // nahoru: dělení beze zbytku, u hodin i na půl
  const n = r0.cislo(2, 12);
  const x = (v === 'h' || v === 'min') && r0.dalsi() < 0.25 ? kk * n + kk / 2 : kk * n;
  return prevodPriklad(id, u, [ud(x, m)], J(v));
}

/** Části hodiny a minuty: [zápis, zlomkem]. */
const CASTI: [R, boolean][] = [
  [r(1, 4), true],
  [r(1, 2), true],
  [r(3, 4), true],
  [r(1, 3), true],
  [r(2, 3), true],
  [r(1, 6), true],
  [r(1, 10), false],
  [r(2, 10), false],
  [r(5, 10), false],
  [r(25, 100), false],
  [r(75, 100), false],
  [r(15, 10), false],
];

function casti(r0: Rng, id: string, u: Uroven): Priklad {
  const [x, zlomkem] = r0.vyber(CASTI);
  const vetsi = r0.dalsi() < 0.8 ? 'h' : 'min';
  const mensi = vetsi === 'h' ? 'min' : 's';
  const nap = `Kolik je to z 60? Třeba čtvrt hodiny je $\\frac{1}{4} \\cdot 60 = 15$ min, desetina hodiny $0{,}1 \\cdot 60 = 6$ min.`;
  if (!zlomkem && r0.dalsi() < 0.4) {
    // minuty na desetinné hodiny
    const m = kratR(x, r(60));
    return prevodPriklad(id, u, [ud(m, mensi)], J(vetsi), `Minuty převedeš na hodiny dělením 60: třeba $15 : 60 = 0{,}25$, tedy 15 min = 0,25 h.`);
  }
  return prevodPriklad(id, u, [ud(x, vetsi, zlomkem)], J(mensi), nap);
}

const DVOJICE: [string, string, number, number][] = [
  // [větší, menší, max větších, převodní číslo]
  ['h', 'min', 9, 60],
  ['h', 'min', 9, 60],
  ['min', 's', 9, 60],
  ['den', 'h', 6, 24],
  ['tyden', 'den', 8, 7],
  ['rok', 'mesic', 6, 12],
];

function slozeny(r0: Rng, id: string, u: Uroven): Priklad {
  const [v, m, max, kk] = r0.vyber(DVOJICE);
  const c = [ud(r0.cislo(1, max), v), ud(r0.cislo(1, kk - 1), m)];
  return prevodPriklad(id, u, c, J(m), `Větší jednotku převeď na menší (násob ${kk}) a přičti zbytek.`);
}

function rozloz(r0: Rng, id: string, u: Uroven): Priklad {
  const [v, m, max, kk] = r0.vyber(DVOJICE);
  const n = r0.cislo(1, max) * kk + r0.cislo(1, kk - 1);
  return rozlozPriklad(id, u, [ud(n, m)], [J(v), J(m)], `Vyděl ${kk} se zbytkem. Podíl jsou celé ${J(v).na}, zbytek zůstane v ${J(m).zn ?? J(m).kolik}.`);
}

// ---------------------------------------------------------------------------
// Úroveň 3

const PASMOVA: string[] = MESTA.map((m) => m.id).filter((id) => id !== 'praha');

function misto(id: string): Misto {
  const m = MESTA.find((x) => x.id === id)!;
  return { nazev: m.nazev, v: m.v, posun: m.leden };
}

function pasma(r0: Rng, id: string, u: Uroven): Priklad {
  const a = r0.dalsi() < 0.6 ? misto('praha') : misto(r0.vyber(PASMOVA));
  let b = misto(r0.vyber(PASMOVA));
  while (b.posun === a.posun) b = misto(r0.vyber(PASMOVA));
  const cas = nahodnyCas(r0, 0, 1435);
  const p = pasmoPostup(cas, a, b);
  const vel = (s: string) => s[0].toUpperCase() + s.slice(1);
  return {
    id,
    uroven: u,
    slovni: `Je leden. ${vel(a.v)} je právě ${textCas(cas)}. Kolik hodin je ${b.v}? ${vel(a.v)} platí čas ${textUTC(a.posun)}, ${b.v} ${textUTC(b.posun)}.`,
    zadaniTex: p.zadaniTex,
    odpoved: odpCas(p.minut!),
    reseni: [{ reseni: p }],
    napoveda: 'Rozdíl časů je rozdíl posunů proti UTC. Kde je posun větší (dál na východ), je víc hodin. Když přejdeš přes půlnoc, změní se i den.',
  };
}

function desetinne(r0: Rng, id: string, u: Uroven): Priklad {
  const h = r0.cislo(1, 5);
  const des = r0.vyber([1, 2, 3, 4, 6, 7, 8, 9, 25, 75, 5]);
  const x = des >= 10 ? r(h * 100 + des, 100) : r(h * 10 + des, 10);
  const druh = r0.cislo(0, 2);
  if (druh === 0) return rozlozPriklad(id, u, [ud(x, 'h')], [J('h'), J('min')], 'Celé hodiny nech, desetinnou část vynásob 60: $0{,}4\\ \\text{h} = 0{,}4 \\cdot 60\\ \\text{min} = 24\\ \\text{min}$.');
  if (druh === 1) {
    const m = Number(kratR(r(Number(x.c) % Number(x.j), x.j), r(60)).c);
    return prevodPriklad(id, u, [ud(h, 'h'), ud(m, 'min')], J('h'), 'Minuty převeď na hodiny (vyděl 60) a přičti celé hodiny: 24 min = 0,4 h.');
  }
  return prevodPriklad(id, u, [ud(x, 'h')], J('min'), 'Hodiny převedeš na minuty násobením 60.');
}

function velke(r0: Rng, id: string, u: Uroven): Priklad {
  const druh = r0.cislo(0, 5);
  if (druh === 0) {
    const [v, na] = r0.vyber<[string, string]>([['h', 's'], ['den', 'min'], ['tyden', 'h'], ['den', 's'], ['tyden', 'min']]);
    return prevodPriklad(id, u, [ud(r0.cislo(1, v === 'den' && na === 's' ? 3 : 9), v)], J(na), 'Převeď po schodech a převodní čísla vynásob: 1 h = 60 · 60 s = 3 600 s, 1 den = 24 · 60 min = 1 440 min.');
  }
  if (druh === 1) {
    // h min s → s
    const c = [ud(r0.cislo(1, 3), 'h'), ud(r0.cislo(1, 59), 'min'), ud(r0.cislo(1, 59), 's')];
    return prevodPriklad(id, u, c, J('s'), 'Každou část převeď na sekundy: 1 h = 3 600 s, 1 min = 60 s. Pak je sečti.');
  }
  if (druh === 2) {
    const n = r0.cislo(1, 4) * 3600 + r0.cislo(1, 59) * 60 + r0.cislo(1, 59);
    return rozlozPriklad(id, u, [ud(n, 's')], [J('h'), J('min'), J('s')], 'Nejdřív vyděl 60 se zbytkem (zbytek jsou sekundy), podíl jsou minuty. Ty znovu vyděl 60 (zbytek jsou minuty, podíl hodiny).');
  }
  if (druh === 3) {
    const n = r0.cislo(1, 3) * 1440 + r0.cislo(1, 23) * 60 + r0.cislo(1, 59);
    return rozlozPriklad(id, u, [ud(n, 'min')], [J('den'), J('h'), J('min')], 'Vyděl 60 se zbytkem (zbytek jsou minuty), podíl jsou hodiny. Ty vyděl 24 (zbytek jsou hodiny, podíl dny).');
  }
  if (druh === 4) {
    const c = [ud(r0.cislo(1, 4), 'tyden'), ud(r0.cislo(1, 6), 'den')];
    return prevodPriklad(id, u, c, J('h'), 'Nejdřív všechno na dny (1 týden = 7 dní), pak na hodiny (1 den = 24 h).');
  }
  const c = [ud(r0.cislo(1, 15), 'rok'), ud(r0.cislo(1, 11), 'mesic')];
  return prevodPriklad(id, u, c, J('mesic'), '1 rok = 12 měsíců. Roky vynásob 12 a přičti měsíce.');
}

function datum(r0: Rng, id: string, u: Uroven): Priklad {
  if (r0.dalsi() < 0.35) {
    const rok = r0.vyber([1900, 2000, 2100, 2400, 1800, 2024, 2025, 2026, 2027, 2028, 2030, 2032, 2036, 2040, 2100, 1996, 2023]);
    const res = prestupnyPostup(rok);
    return {
      id,
      uroven: u,
      pokyn: `Je rok ${rok} přestupný?`,
      zadaniTex: res.zadaniTex,
      zobrazeniTex: '',
      odpoved: { typ: 'anoNe', ano: res.zaverTex.startsWith('\\text{Ano') },
      reseni: [{ reseni: res }],
      napoveda: 'Přestupný je rok dělitelný 4. Roky dělitelné 100 přestupné nejsou, ledaže jsou dělitelné 400 (rok 2000 ano, 1900 ne).',
    };
  }
  const rok = r0.cislo(2025, 2032);
  const m1 = r0.cislo(1, 11);
  const m2 = Math.min(12, m1 + r0.cislo(0, 2));
  const d1 = r0.cislo(1, dniVMesici(m1, rok) - (m1 === m2 ? 1 : 0));
  const d2 = m1 === m2 ? r0.cislo(d1 + 1, dniVMesici(m2, rok)) : r0.cislo(1, dniVMesici(m2, rok));
  const od: Datum = { d: d1, m: m1 };
  const do_: Datum = { d: d2, m: m2 };
  const res = dnyPostup(od, do_, rok);
  return {
    id,
    uroven: u,
    slovni: `Kolik dní uplyne od ${textDatumSlovy(od)} do ${textDatumSlovy(do_)} ${rok}?`,
    zadaniTex: res.zadaniTex,
    odpoved: { typ: 'cislo', hodnota: res.minut! },
    reseni: [{ reseni: res }],
    jednotka: 'dní',
    napoveda: `Spočítej dny do konce ${MESICE_2[m1 - 1]}, přičti celé měsíce mezi tím a dny z posledního měsíce. Měsíce mají 31, 30, nebo 28 (29) dní.`,
  };
}

// ---------------------------------------------------------------------------
// Slovní úlohy

interface Slovni {
  text: string;
  uvaha: string;
  res: ReseniC;
  odpoved: Odpoved;
  jednotka?: string;
  napoveda: string;
}

const vel = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Přibližná délka letu z Prahy v hodinách (od, do), aby úlohy byly uvěřitelné. */
const DELKA_LETU: Record<string, [number, number]> = {
  newyork: [8, 9],
  chicago: [9, 10],
  losangeles: [11, 12],
  rio: [12, 13],
  mexiko: [12, 13],
  tokio: [12, 13],
  peking: [9, 10],
  dubaj: [5, 6],
  bangkok: [10, 11],
  singapur: [12, 12],
  dilli: [7, 8],
  londyn: [1, 2],
};

/** Let: odlet v místním čase, délka letu, přílet v místním čase cíle. */
function let_(r0: Rng, zId: string, naId: string): Slovni {
  const a = misto(zId);
  const b = misto(naId);
  const odlet = nahodnyCas(r0, 6 * 60, 22 * 60);
  const [hmin, hmax] = DELKA_LETU[zId === 'praha' ? naId : zId];
  const delka = r0.cislo(hmin, hmax) * 60 + r0.vyber([0, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
  const p1 = posunPostup(odlet, '+', delka);
  const p2 = pasmoPostup(p1.minut!, a, b);
  const den = p1.den! + p2.den!;
  const res: ReseniC = {
    zadaniTex: p1.zadaniTex,
    kroky: [
      k(`Nejdřív spočítej přílet podle času ${a.v}:`),
      ...p1.kroky,
      k(`Letadlo přistane, když je ${a.v} ${textCasDen(p1.minut!, p1.den!)}. Teď převeď tento čas do pásma ${b.v.replace(/^v /, 'v ')}.`),
      ...p2.kroky,
    ],
    zaverTex: texCasDen(p2.minut!, den),
    minut: p2.minut,
  };
  return {
    text: `Letadlo odlétá ${a.v} v ${textCas(odlet)} místního času a let trvá ${textDoba(delka)}. V kolik hodin místního času přistane ${b.v}? Je leden: ${a.v} platí čas ${textUTC(a.posun)}, ${b.v} ${textUTC(b.posun)}.`,
    uvaha: 'Nejdřív přičteme délku letu k času odletu, pak výsledek převedeme na místní čas v cíli.',
    res,
    odpoved: odpCas(p2.minut!),
    napoveda: `Přičti délku letu k ${textCas(odlet)}. Pak vezmi rozdíl posunů ${textUTC(b.posun)} a ${textUTC(a.posun)}.`,
  };
}

const SLOVNI: ((r0: Rng) => Slovni)[] = [
  (r0) => let_(r0, 'praha', r0.vyber(['newyork', 'chicago', 'losangeles', 'rio', 'mexiko'])),
  (r0) => let_(r0, 'praha', r0.vyber(['tokio', 'peking', 'dubaj', 'bangkok', 'singapur', 'dilli'])),
  (r0) => let_(r0, r0.vyber(['newyork', 'londyn', 'tokio', 'dubaj']), 'praha'),
  // film
  (r0) => {
    const zac = nahodnyCas(r0, 15 * 60, 20 * 60 + 30);
    const delka = r0.cislo(90, 175);
    const p = posunPostup(zac, '+', delka);
    const prevod = rozlozPostupC([ud(delka, 'min')], [J('h'), J('min')]);
    const res: ReseniC = { zadaniTex: p.zadaniTex, kroky: [k(`Délku filmu převeď na hodiny a minuty.`), ...prevod.kroky, ...p.kroky], zaverTex: p.zaverTex, minut: p.minut };
    return {
      text: `Film začíná v ${textCas(zac)} a trvá ${delka} minut. V kolik hodin skončí?`,
      uvaha: 'Délku filmu zapíšeme v hodinách a minutách a přičteme ji k začátku.',
      res,
      odpoved: odpCas(p.minut!),
      napoveda: `${delka} min = ${textDoba(delka)}. To přičti k ${textCas(zac)}.`,
    };
  },
  // přestup
  (r0) => {
    const prij = nahodnyCas(r0, 6 * 60, 20 * 60, 1);
    const odj = prij + r0.cislo(6, 75);
    const d = dobaPostup(prij, odj);
    const mista = r0.vyber(['Kolíně', 'Pardubicích', 'Olomouci', 'Plzni', 'Českých Budějovicích', 'Jihlavě']);
    return {
      text: `Vlak přijede v ${mista} v ${textCas(prij)}. Autobus, na který přestupuješ, odjíždí v ${textCas(odj)}. Kolik času máš na přestup?`,
      uvaha: 'Hledáme dobu od příjezdu vlaku do odjezdu autobusu.',
      res: d,
      odpoved: odpDoba(d.minut!),
      napoveda: NAP_DOBA,
    };
  },
  // pečení, nabíjení přes půlnoc
  (r0) => {
    const nabiji = r0.dalsi() < 0.5;
    const zac = nabiji ? nahodnyCas(r0, 21 * 60, 23 * 60 + 50) : nahodnyCas(r0, 10 * 60, 18 * 60);
    const delka = nabiji ? r0.cislo(1, 4) * 60 + r0.vyber([15, 20, 30, 40, 45]) : r0.cislo(0, 1) * 60 + r0.vyber([25, 35, 40, 45, 50, 55]);
    const p = posunPostup(zac, '+', delka);
    return {
      text: nabiji ? `Mobil dáš nabíjet v ${textCas(zac)}. Nabíjení trvá ${textDoba(delka)}. V kolik hodin bude mobil nabitý?` : `Dort dáš péct v ${textCas(zac)}. Peče se ${textDoba(delka)}. V kolik hodin ho vyndáš z trouby?`,
      uvaha: 'K času začátku přičteme dobu.',
      res: p,
      odpoved: odpCas(p.minut!),
      napoveda: NAP_POSUN,
    };
  },
  // trénink za několik týdnů
  (r0) => {
    const kolikrat = r0.cislo(2, 4);
    const delka = r0.vyber([30, 40, 45, 50, 75, 90]);
    const tydnu = r0.cislo(2, 6);
    const n = kolikrat * tydnu;
    const celkem = n * delka;
    const roz = rozlozPostupC([ud(celkem, 'min')], [J('h'), J('min')]);
    const res: ReseniC = {
      zadaniTex: `${n} \\cdot ${delka}\\ \\text{min}`,
      kroky: [k(`Za ${tydnu} týdnů je ${kolikrat} · ${tydnu} tréninků:`, `${kolikrat} \\cdot ${tydnu} = ${n}`), k('Celkem minut:', `${n} \\cdot ${delka} = ${celkem}`), ...roz.kroky],
      zaverTex: `${n} \\cdot ${delka}\\ \\text{min} = ${texDoba(celkem)}`,
    };
    return {
      text: `Trénuješ ${kolikrat}krát týdně po ${delka} minutách. Kolik hodin a minut natrénuješ za ${tydnu} týdnů?`,
      uvaha: 'Spočítáme všechny tréninky, jejich minuty a převedeme je na hodiny a minuty.',
      res,
      odpoved: odpDoba(celkem),
      napoveda: `Vynásob počet tréninků délkou jednoho. Minuty pak vyděl 60 se zbytkem.`,
    };
  },
  // videohovor
  (r0) => {
    const b = misto(r0.vyber(['newyork', 'losangeles', 'tokio', 'sydney', 'dubaj', 'londyn', 'peking']));
    const a = misto('praha');
    const cas = nahodnyCas(r0, 7 * 60, 21 * 60, 15);
    const p = pasmoPostup(cas, b, a);
    return {
      text: `Kamarádka ${b.v} ti chce zavolat v ${textCas(cas)} svého času. Kolik bude v tu chvíli hodin v Praze? Je leden: ${b.v} platí čas ${textUTC(b.posun)}, v Praze ${textUTC(a.posun)}.`,
      uvaha: 'Převádíme čas z jednoho pásma do druhého podle rozdílu posunů proti UTC.',
      res: p,
      odpoved: odpCas(p.minut!),
      napoveda: 'Odečti posuny proti UTC. Když je Praha dál na východ, přičítáš, když na západ, odečítáš.',
    };
  },
  // prázdniny / tábor ve dnech
  (r0) => {
    const rok = r0.cislo(2026, 2030);
    const od: Datum = { d: r0.cislo(20, 30), m: 6 };
    const do_: Datum = { d: r0.cislo(1, 15), m: r0.vyber([8, 9]) };
    const res = dnyPostup(od, do_, rok);
    return {
      text: `Kolik dní uplyne od ${textDatumSlovy(od)} do ${textDatumSlovy(do_)} ${rok}?`,
      uvaha: 'Sečteme dny do konce června, celé měsíce mezi tím a dny z posledního měsíce.',
      res,
      odpoved: { typ: 'cislo', hodnota: res.minut! },
      jednotka: 'dní',
      napoveda: 'Červen má 30 dní, červenec a srpen 31.',
    };
  },
];

function slovni(r0: Rng, id: string, u: Uroven): Priklad {
  const x = r0.vyber(SLOVNI)(r0);
  return {
    id,
    uroven: u,
    slovni: x.text,
    zadaniTex: x.res.zadaniTex,
    odpoved: x.odpoved,
    reseni: [{ nadpis: x.uvaha, reseni: x.res }],
    jednotka: x.jednotka,
    napoveda: x.napoveda,
  };
}

// ---------------------------------------------------------------------------

export type TypPrikladu =
  | 'jizdniRad'
  | 'doba'
  | 'posun'
  | 'rozvrh'
  | 'prevod'
  | 'casti'
  | 'slozeny'
  | 'rozloz'
  | 'pasma'
  | 'desetinne'
  | 'velke'
  | 'datum'
  | 'pulnoc'
  | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { jizdniRad: jizdniRadPriklad, doba: (r0, id, u) => dobaPriklad(r0, id, u), posun: (r0, id, u) => posunPriklad(r0, id, u), rozvrh: rozvrhPriklad },
  2: { prevod: prevod2, casti, slozeny, rozloz },
  3: {
    pasma,
    desetinne,
    velke,
    datum,
    pulnoc: (r0, id, u) => (r0.dalsi() < 0.5 ? dobaPriklad(r0, id, u, true) : posunPriklad(r0, id, u, true)),
    slovni,
  },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['jizdniRad', 0.35], ['doba', 0.25], ['posun', 0.25], ['rozvrh', 0.15]],
  2: [['prevod', 0.3], ['casti', 0.24], ['slozeny', 0.23], ['rozloz', 0.23]],
  3: [['pasma', 0.2], ['desetinne', 0.14], ['velke', 0.14], ['datum', 0.14], ['pulnoc', 0.12], ['slovni', 0.26]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r0 = rng(seed);
  const t = r0.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ as TypPrikladu] ? (volby.typ as TypPrikladu) : undefined;
  if (!typ) {
    let s = 0;
    for (const [kk, v] of VAHY[uroven]) {
      s += v;
      if (t < s) {
        typ = kk;
        break;
      }
    }
    typ ??= VAHY[uroven][VAHY[uroven].length - 1][0];
  }
  return TYPY[uroven][typ]!(r0, `c${uroven}-${typ}-${seed}`, uroven);
}
