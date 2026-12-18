// Generátor příkladů k tématu 2.25 (válec: povrch a objem). Válec nový RVP ve výpočtech nemá
// (rozšíření), úrovně proto navazují na metodickou podporu RVP u příbuzných výstupů:
//   Na začátku: „Rozpozná tělesa (hranol, válec, jehlan, kužel a kouli).“ (MAT-MAT-003-ZV9-007),
//     síť válce: podstavy jsou kruhy, plášť je obdélník obvod podstavy × výška
//     (MAT-MAT-003-ZV9-008 „Určí síť běžného trojrozměrného tělesa (tzn. hranolu, válce …)“),
//     délka obdélníku pláště, objem s celými čísly;
//   Na cestě: obdobně jako „Vypočítá obvod a obsah kruhu.“ a „Vypočítá objem pravoúhlého hranolu.“
//     (MAT-MAT-002-ZV9-005): objem, plášť, povrch z poloměru i průměru, desetinná čísla,
//     π ≐ 3,14 i 22/7, objem v litrech, nádoba bez víka;
//   Splněno: obdobně jako „Řeší úlohy včetně úloh z reálného světa …“: výška a poloměr z objemu
//     nebo pláště, trubka, slovní úlohy (plechovka, sud, bazén, omítka, válec silnice, roura,
//     odměrný válec, betonový příklop, žlab, rovnostranný válec, hrnek).
// Slovní úlohy vycházejí z lekce TU Trnava (válec silnice, odměrný válec, rovnostranný válec),
// z pracovního listu mechmes.websnadno.cz (bazén, příklop, vodojem, žlab) a z pracovního listu
// MatemaTech PF JČU (roura). Správná odpověď je přesně ta, která vyjde s předepsaným π; typické
// chybné odpovědi (průměr místo poloměru, jen jedna podstava, jen plášť, zapomenutá dvojka,
// neprovedený převod na litry, jiné π) dostanou radu.

import type { Krok } from './zlomky.ts';
import { delR, kratR, minusR, r, strR, texR, textR, type R } from './mocniny-deseti.ts';
import { jednotka, zaokrouhli } from './jednotky.ts';
import { kruhPostup, maMist, naMist, piInfo, zalomK, type Pi } from './kruh.ts';
import { obrazekValce, polomerValcePostup, prectiV, rovnostrannyPostup, trubkaPostup, valecPostup, vyskaValcePostup, type CoV, type ObrazekValce, type VolbyV } from './valec.ts';
import type { ObrazekT, ReseniT } from './telesa.ts';
import type { Odpoved, Priklad, RadaOdpovedi, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

// ---------------------------------------------------------------------------
// Pomocné funkce

/** Číslo n/10^d jako zápis do zadání: „2,5“. */
const zd = (n: number, d = 0) => textR(r(n, 10 ** d));
/** Zápis bez mezer (pro čtení knihovnou). */
const bez = (s: string) => s.replace(/ /g, '');
const T = (j: string) => jednotka(j).tex;
const Jt = (j: string) => jednotka(j).text;
const num = (x: R) => Number(x.c) / Number(x.j);
const D = (s: string, j?: string) => prectiV(bez(s), j);
const rovna = (a: R, b: R) => a.c === b.c && a.j === b.j;

/** Pokyn k π a zaokrouhlení. */
function pokynPi(p: Pi, zaokrouhlit: boolean, mist = 2): string {
  const pi = p === '22/7' ? 'Počítej s $\\pi \\doteq \\frac{22}{7}$.' : p === 'kalkulacka' ? 'Počítej s π z kalkulačky.' : 'Počítej s $\\pi \\doteq 3{,}14$.';
  return zaokrouhlit ? `${pi} Výsledek zaokrouhli ${naMist(mist)}.` : pi;
}

/** Rady k typickým chybám: hodnoty v jednotce výsledku; hodnota stejná jako správná se vynechá. */
function rady(spravne: R, kandidati: [R | null | undefined, string, number?][]): RadaOdpovedi[] {
  const out: RadaOdpovedi[] = [];
  for (const [x, zprava, tol = 0.0051] of kandidati) {
    if (!x) continue;
    if (Math.abs(num(x) - num(spravne)) <= tol * 2 + 1e-9) continue;
    if (out.some((o) => Math.abs(Number(o.hodnota) - num(x)) <= tol * 2)) continue;
    out.push({ hodnota: strR(zaokrouhli(x, 4)), zprava, tolerance: String(Math.max(0.0001, Math.round(tol * 10000) / 10000)) });
  }
  return out;
}

const RADA_PI = 'Skoro. Počítal/a jsi ale asi s jinou hodnotou π. V téhle úloze dosaď za π číslo ze zadání.';

function radaPi(spravne: R, jine: R): [R, string, number] | null {
  const rozdil = Math.abs(num(spravne) - num(jine));
  if (rozdil < 0.004) return null;
  return [jine, RADA_PI, Math.min(0.051, rozdil / 2.5)];
}

function odpV(res: ReseniT, rd: RadaOdpovedi[] = []): Odpoved {
  const j = jednotka(res.jednotka!);
  return { typ: 'velicina', hodnota: strR(res.vysl), jednotka: j.id, tex: `${texR(res.vysl)}\\ ${j.tex}`, rady: rd.length ? rd : undefined };
}

function priklad(id: string, u: Uroven, res: ReseniT, pokyn: string, zobrazeniTex: string, napoveda: string, obrazek: ObrazekT | undefined, rd: RadaOdpovedi[] = []): Priklad {
  return { id, uroven: u, pokyn, zadaniTex: res.zadaniTex, zobrazeniTex, odpoved: odpV(res, rd), reseni: [{ reseni: res }], jednotka: jednotka(res.jednotka!).text, obrazekTeleso: obrazek, napoveda };
}

function slovniP(id: string, u: Uroven, text: string, casti: { nadpis?: string; reseni: ReseniT }[], napoveda: string, obrazek: ObrazekT | undefined, rd: RadaOdpovedi[] = [], odpoved?: { o: Odpoved; jednotka: string }): Priklad {
  const posl = casti[casti.length - 1].reseni;
  return {
    id,
    uroven: u,
    slovni: text,
    zadaniTex: posl.zadaniTex,
    odpoved: odpoved?.o ?? odpV(posl, rd),
    reseni: casti,
    jednotka: odpoved ? odpoved.jednotka : jednotka(posl.jednotka!).text,
    obrazekTeleso: obrazek,
    napoveda,
  };
}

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

/** Vlastní řešení navazující na postup z knihovny: kroky zalomené jako v knihovně. */
function vlastni(kroky: Krok[], zaverTex: string, vysl: R, j: string | null, zadaniTex = ''): ReseniT {
  return { kroky: kroky.map((k) => (k.latex ? { ...k, latex: zalomK(k.latex) } : k)), zadaniTex, zaverTex, vysl, jednotka: j, priblizne: true };
}

/** Údaj do zobrazení: „r = 2{,}5\ \text{cm}“. */
const U = (jm: string, x: string, j: string) => `${jm} = ${x.replace(',', '{,}').replace(/ /g, '\\,')}\\ ${T(j)}`;
const OTAZKA: Record<CoV, string> = { V: 'V = \\;?', S: 'S = \\;?', Spl: 'S_{pl} = \\;?', bezVika: 'S = \\;?', Sp: 'S_p = \\;?' };

const obr = (dano: 'r' | 'd', x: string, v: string, j: string, co?: CoV, vol: { lezi?: boolean; jv?: string } = {}): ObrazekT => ({ valec: obrazekValce(dano, D(x, j), D(v, vol.jv ?? j), { co, lezi: vol.lezi }).valec });

/** Je potřeba zaokrouhlovat? Výsledek se zadaným počtem míst se liší od přesného. */
const zaokrouhleno = (res: ReseniT, presne: ReseniT) => !rovna(res.vysl, presne.vysl);

/**
 * Válec z poloměru nebo průměru a výšky: objem, povrch, plášť, povrch bez víka. Rady k typickým
 * chybám jsou spočítané stejnou knihovnou se „špatnými“ údaji.
 */
function valecPriklad(id: string, u: Uroven, dano: 'r' | 'd', x: string, v: string, j: string, co: CoV, p: Pi, vol: { na?: string; mist?: number; napoveda: string; pokynNavic?: string; jv?: string; obr?: ObrazekT }): Priklad {
  const X = D(x, j);
  const V = D(v, vol.jv ?? j);
  const mist = vol.mist ?? 2;
  const volby: VolbyV = { pi: p, na: vol.na, mist };
  const res = valecPostup(dano, X, V, co, volby);
  const presne = valecPostup(dano, X, V, co, { ...volby, mist: 12 });
  const P = (c: CoV, d2: 'r' | 'd' = dano) => valecPostup(d2, X, V, c, { pi: p, na: vol.na, mist: 6 }).vysl;
  const k: [R | null | undefined, string, number?][] = [];
  if (co === 'V') {
    if (dano === 'd') k.push([P('V', 'r'), 'Do vzorce $V = \\pi \\cdot r^2 \\cdot v$ patří poloměr, ne průměr. Poloměr je polovina průměru.']);
    k.push([kratR(P('V'), r(2)), 'Objem je $\\pi \\cdot r^2 \\cdot v$, bez dvojky. Obsah podstavy je $\\pi \\cdot r^2$.']);
    if (!vol.na) k.push([P('Spl'), 'To je obsah pláště $2 \\cdot \\pi \\cdot r \\cdot v$. Objem je obsah podstavy krát výška: $\\pi \\cdot r^2 \\cdot v$.']);
  }
  if (co === 'S') {
    k.push([P('Spl'), 'To je jen plášť. K povrchu patří i obě podstavy: $S = 2 \\cdot \\pi \\cdot r^2 + 2 \\cdot \\pi \\cdot r \\cdot v$.']);
    k.push([P('bezVika'), 'Válec má dvě podstavy, dno i víko. Obsah podstavy vezmi dvakrát.']);
    if (dano === 'd') k.push([P('S', 'r'), 'Do vzorce patří poloměr, ne průměr. Poloměr je polovina průměru.']);
  }
  if (co === 'Spl') {
    k.push([delR(P('Spl'), r(2)), 'Obvod podstavy je $2 \\cdot \\pi \\cdot r$. Nezapomněl/a jsi na dvojku?']);
    if (dano === 'd') k.push([P('Spl', 'r'), 'Obvod podstavy z průměru je $\\pi \\cdot d$. Vzorec $2 \\cdot \\pi \\cdot r$ je s poloměrem.']);
    k.push([P('S'), 'To je celý povrch. Plášť je jen obdélník bez podstav: $2 \\cdot \\pi \\cdot r \\cdot v$.']);
  }
  if (co === 'bezVika') {
    k.push([P('S'), 'Nádoba nemá víko. Počítej jen jednu podstavu (dno) a plášť.']);
    k.push([P('Spl'), 'To je jen plášť. Přičti ještě dno.']);
    if (dano === 'd') k.push([P('bezVika', 'r'), 'Do vzorce patří poloměr, ne průměr. Poloměr je polovina průměru.']);
  }
  if (vol.na && vol.na !== X.j?.id) {
    const bezPrevodu = valecPostup(dano, X, V, co, { pi: p, mist: 6 }).vysl;
    k.push([bezPrevodu, `Výsledek převeď na ${Jt(vol.na)}.`]);
  }
  if (p !== 'kalkulacka') {
    const rp = radaPi(res.vysl, valecPostup(dano, X, V, co, { pi: 'kalkulacka', na: vol.na, mist: 4 }).vysl);
    if (rp) k.push(rp);
  }
  const pokyn = [vol.pokynNavic ?? '', pokynPi(p, zaokrouhleno(res, presne), mist)].filter(Boolean).join(' ');
  const zob = `${U(dano, x, j)},\\quad ${U('v', v, vol.jv ?? j)},\\quad ${OTAZKA[co]}`;
  return priklad(id, u, res, pokyn, zob, vol.napoveda, vol.obr ?? obr(dano, x, v, j, co, { jv: vol.jv }), rady(res.vysl, k));
}

const NAP_V = 'Objem válce je obsah podstavy krát výška: $V = \\pi \\cdot r^2 \\cdot v$.';
const NAP_S = 'Povrch válce jsou dvě podstavy a plášť: $S = 2 \\cdot \\pi \\cdot r^2 + 2 \\cdot \\pi \\cdot r \\cdot v$.';
const NAP_PL = 'Plášť je obdélník: obvod podstavy krát výška, $S_{pl} = 2 \\cdot \\pi \\cdot r \\cdot v$.';

// ---------------------------------------------------------------------------
// Na začátku

const PREDMETY: { text: string; teleso: number }[] = [
  { text: 'Plechovka od fazolí', teleso: 0 },
  { text: 'Nová kulatá tužka bez špičky', teleso: 0 },
  { text: 'Roura od kamen', teleso: 0 },
  { text: 'Kulatá čajová svíčka', teleso: 0 },
  { text: 'Šestihranná tužka', teleso: 1 },
  { text: 'Krabice od bot', teleso: 1 },
  { text: 'Kornout na zmrzlinu', teleso: 2 },
  { text: 'Tenisový míček', teleso: 3 },
];
const TELESA = ['válec', 'hranol', 'kužel', 'koule'];
const PROC = [
  'Má dvě shodné kruhové podstavy proti sobě a mezi nimi zakřivený plášť. To je válec.',
  'Podstavy jsou mnohoúhelníky (šestiúhelník, obdélník) a boční stěny jsou rovné obdélníky. To je hranol.',
  'Má jen jednu kruhovou podstavu a nahoře se zužuje do špičky. To je kužel.',
  'Nemá žádnou rovnou plochu, všechny body povrchu jsou stejně daleko od středu. To je koule.',
];

const POJMY: { otazka: string; moznosti: string[]; spravne: number; proc: string }[] = [
  { otazka: 'Jaký tvar mají podstavy válce?', moznosti: ['kruh', 'čtverec', 'obdélník', 'trojúhelník'], spravne: 0, proc: 'Válec má dvě shodné podstavy. Jsou to kruhy, které leží proti sobě v rovnoběžných rovinách.' },
  { otazka: 'Jaký tvar má plášť válce, když ho rozstřihneš a rozvineš do roviny?', moznosti: ['kruh', 'obdélník', 'trojúhelník', 'kruhová výseč'], spravne: 1, proc: 'Rozvinutý plášť je obdélník. Jedna strana je obvod podstavy, druhá výška válce. Představ si etiketu z plechovky.' },
  { otazka: 'Rozvinutý plášť válce je obdélník. Jak dlouhá je jeho delší strana kolem podstavy?', moznosti: ['jako poloměr podstavy', 'jako průměr podstavy', 'jako obvod podstavy', 'jako obsah podstavy'], spravne: 2, proc: 'Plášť se ovine kolem celé podstavy. Jeho strana je proto stejně dlouhá jako obvod podstavy, tedy délka kružnice $2 \\cdot \\pi \\cdot r$.' },
  { otazka: 'Co je výška válce?', moznosti: ['vzdálenost obou podstav', 'průměr podstavy', 'obvod podstavy', 'délka pláště kolem dokola'], spravne: 0, proc: 'Výška válce je vzdálenost jeho dvou podstav. U ležícího válce (roury) je to jeho délka.' },
  { otazka: 'Z čeho se skládá síť válce?', moznosti: ['ze dvou kruhů a obdélníku', 'z jednoho kruhu a obdélníku', 'ze dvou kruhů a trojúhelníku', 'ze šesti obdélníků'], spravne: 0, proc: 'Síť válce tvoří dvě podstavy (shodné kruhy) a plášť (obdélník).' },
  { otazka: 'Kolik podstav má válec?', moznosti: ['jednu', 'dvě', 'tři', 'žádnou'], spravne: 1, proc: 'Válec má dvě shodné kruhové podstavy, dno a víko.' },
];

function pojmy(rr: Rng, id: string, u: Uroven): Priklad {
  if (rr.dalsi() < 0.45) {
    const q = rr.vyber(PREDMETY);
    return {
      id,
      uroven: u,
      slovni: `${q.text}: jaký tvar tělesa má?`,
      zadaniTex: '',
      odpoved: { typ: 'volba', moznosti: TELESA, spravne: q.teleso },
      reseni: [{ reseni: { kroky: [{ popis: PROC[q.teleso] }], zadaniTex: '', zaverTex: `\\text{${TELESA[q.teleso]}}` } }],
      napoveda: 'Válec má dvě kruhové podstavy a zakřivený plášť. Hranol má podstavy mnohoúhelníky, kužel jednu podstavu a špičku, koule žádnou rovnou plochu.',
    };
  }
  const q = rr.vyber(POJMY);
  return {
    id,
    uroven: u,
    slovni: q.otazka,
    zadaniTex: '',
    odpoved: { typ: 'volba', moznosti: q.moznosti, spravne: q.spravne },
    reseni: [{ reseni: { kroky: [{ popis: q.proc }], zadaniTex: '', zaverTex: `\\text{${q.moznosti[q.spravne]}}` } }],
    obrazekTeleso: { valec: { r: 1, v: 2, popisR: 'r', popisV: 'v' }, sitValce: { r: 1, v: 2, popisR: 'r', popisV: 'v', popisO: 'o = ?' } },
    napoveda: 'Představ si plechovku: dno a víko jsou kruhy, etiketa kolem je plášť. Když ji odlepíš, je to obdélník.',
  };
}

/** Délka obdélníku pláště: obvod podstavy. */
function plastRozmer(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const dano: 'r' | 'd' = rr.dalsi() < 0.5 ? 'r' : 'd';
  const x = String(rr.cislo(2, 20));
  const v = String(rr.cislo(3, 25));
  const res = kruhPostup(dano, D(x, j), 'o', {
    predtim: [{ popis: 'Plášť se ovine kolem podstavy. Delší strana obdélníku pláště je proto stejně dlouhá jako obvod podstavy, délka kružnice. Výška válce tu nehraje roli.' }],
  });
  const P = piInfo('3,14');
  const xx = D(x, j).x;
  const rx = dano === 'r' ? xx : delR(xx, r(2));
  const kand: [R | null | undefined, string, number?][] = [
    [kratR(P.x, rx), 'Obvod podstavy je $2 \\cdot \\pi \\cdot r$ (nebo $\\pi \\cdot d$). Nezapomněl/a jsi na dvojku?'],
    [kratR(kratR(P.dva, rx), D(v, j).x), 'To je obsah celého pláště. Ptáme se jen na délku obdélníku, tedy obvod podstavy.'],
    [kratR(P.x, kratR(rx, rx)), 'To je obsah podstavy. Délka pláště je obvod podstavy: $2 \\cdot \\pi \\cdot r$.'],
  ];
  if (dano === 'd') kand.push([kratR(P.dva, xx), 'Vzorec $2 \\cdot \\pi \\cdot r$ je s poloměrem. S průměrem je obvod $\\pi \\cdot d$.']);
  return priklad(
    id,
    u,
    res,
    `Válec má ${dano === 'r' ? 'poloměr' : 'průměr'} podstavy ${x} ${Jt(j)} a výšku ${v} ${Jt(j)}. Jak dlouhý je obdélník jeho rozvinutého pláště (strana kolem podstavy)? ${pokynPi('3,14', false)}`,
    `${U(dano, x, j)},\\quad ${U('v', v, j)},\\quad o = \\;?`,
    'Plášť se ovine kolem podstavy, takže jeho délka je obvod podstavy: $o = 2 \\cdot \\pi \\cdot r = \\pi \\cdot d$.',
    { valec: obrazekValce(dano, D(x, j), D(v, j)).valec, sitValce: { r: num(rx), v: num(D(v, j).x), popisR: 'r', popisV: `v = ${v} ${Jt(j)}`, popisO: 'o = ?' } },
    rady(res.vysl, kand),
  );
}

/** Objem s celými čísly. */
function objemZ(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  return valecPriklad(id, u, 'r', String(rr.cislo(1, 10)), String(rr.cislo(1, 20)), j, 'V', '3,14', { napoveda: NAP_V, pokynNavic: VYPOCITEJ.V });
}

/** Obsah podstavy (dno plechovky, víko). */
function podstava(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const dano: 'r' | 'd' = rr.dalsi() < 0.5 ? 'r' : 'd';
  const x = dano === 'r' ? String(rr.cislo(1, 12)) : String(2 * rr.cislo(1, 10));
  return valecPriklad(id, u, dano, x, String(rr.cislo(2, 20)), j, 'Sp', '3,14', {
    napoveda: 'Podstava válce je kruh: $S_p = \\pi \\cdot r^2$. Výšku k tomu nepotřebuješ.',
    pokynNavic: 'Vypočítej obsah podstavy válce.',
  });
}

// ---------------------------------------------------------------------------
// Na cestě

/** Rozměr: celé číslo, nebo s jedním desetinným místem; u 22/7 násobek 7. */
function rozmer(rr: Rng, p: Pi, d: boolean): string {
  if (p === '22/7') return String((d ? 14 : 7) * rr.cislo(1, 3));
  if (d) return rr.dalsi() < 0.6 ? String(2 * rr.cislo(1, 15)) : zd(rr.cislo(11, 99), 1);
  return rr.dalsi() < 0.6 ? String(rr.cislo(2, 15)) : zd(rr.cislo(11, 99), 1);
}
const vyska = (rr: Rng) => (rr.dalsi() < 0.7 ? String(rr.cislo(2, 30)) : zd(rr.cislo(15, 150), 1));

const VYPOCITEJ: Partial<Record<CoV, string>> = { V: 'Vypočítej objem válce.', Spl: 'Vypočítej obsah pláště válce.', S: 'Vypočítej povrch válce.' };

function vypocet(co: CoV, nap: string): Gen {
  return (rr, id, u) => {
    const p: Pi = rr.dalsi() < 0.2 ? '22/7' : '3,14';
    const dano: 'r' | 'd' = rr.dalsi() < 0.55 ? 'r' : 'd';
    return valecPriklad(id, u, dano, rozmer(rr, p, dano === 'd'), vyska(rr), rr.vyber(['cm', 'dm', 'm', 'mm']), co, p, { napoveda: nap, pokynNavic: VYPOCITEJ[co] });
  };
}
const objem = vypocet('V', NAP_V);
const plast = vypocet('Spl', NAP_PL);
const povrch = vypocet('S', NAP_S);

/** Objem v litrech (nebo v ml, hl). */
function litry(rr: Rng, id: string, u: Uroven): Priklad {
  const typ = rr.vyber(['cm-l', 'dm-l', 'cm-ml', 'm-hl'] as const);
  const dano: 'r' | 'd' = rr.dalsi() < 0.5 ? 'r' : 'd';
  if (typ === 'cm-l') {
    const x = dano === 'r' ? String(rr.cislo(5, 20)) : String(2 * rr.cislo(5, 20));
    return valecPriklad(id, u, dano, x, String(rr.cislo(10, 40)), 'cm', 'V', '3,14', { na: 'l', napoveda: `${NAP_V} Pak převeď na litry: $1\\ \\text{l} = 1\\ \\text{dm}^3 = 1000\\ \\text{cm}^3$.`, pokynNavic: 'Kolik litrů se vejde do válce? Výsledek napiš v litrech.' });
  }
  if (typ === 'dm-l') {
    const x = dano === 'r' ? String(rr.cislo(1, 6)) : String(2 * rr.cislo(1, 6));
    return valecPriklad(id, u, dano, x, String(rr.cislo(2, 12)), 'dm', 'V', '3,14', { na: 'l', napoveda: `${NAP_V} Litr je krychlový decimetr: $1\\ \\text{l} = 1\\ \\text{dm}^3$.`, pokynNavic: 'Kolik litrů se vejde do válce? Výsledek napiš v litrech.' });
  }
  if (typ === 'cm-ml') {
    const x = dano === 'r' ? String(rr.cislo(2, 6)) : String(2 * rr.cislo(2, 6));
    return valecPriklad(id, u, dano, x, String(rr.cislo(5, 15)), 'cm', 'V', '3,14', { na: 'ml', napoveda: `${NAP_V} Mililitr je krychlový centimetr: $1\\ \\text{ml} = 1\\ \\text{cm}^3$.`, pokynNavic: 'Kolik mililitrů se vejde do válce? Výsledek napiš v mililitrech.' });
  }
  const x = dano === 'r' ? zd(rr.cislo(5, 30), 1) : zd(2 * rr.cislo(5, 30), 1);
  return valecPriklad(id, u, dano, x, zd(rr.cislo(5, 25), 1), 'm', 'V', '3,14', { na: 'hl', napoveda: `${NAP_V} Pak převeď na hektolitry: $1\\ \\text{m}^3 = 1000\\ \\text{l} = 10\\ \\text{hl}$.`, pokynNavic: 'Kolik hektolitrů se vejde do válce? Výsledek napiš v hektolitrech.' });
}

const NADOBY: [string, string, [number, number], [number, number], 'cm' | 'm'][] = [
  ['Hrnek bez ucha', 'Kolik cm² glazury pokrývá jeho vnější stranu včetně dna?', [6, 9], [8, 11], 'cm'],
  ['Kbelík tvaru válce', 'Kolik cm² plechu je potřeba na jeho výrobu?', [24, 30], [25, 35], 'cm'],
  ['Kruhový bazén', 'Kolik m² fólie je potřeba na vyložení dna a stěn?', [3, 6], [1, 2], 'm'],
  ['Květináč tvaru válce', 'Kolik cm² má jeho vnější povrch (bez otvoru nahoře)?', [10, 20], [10, 20], 'cm'],
];

/** Nádoba bez víka: dno a plášť. */
function bezVika(rr: Rng, id: string, u: Uroven): Priklad {
  const [nazev, otazka, [d1, d2], [v1, v2], j] = rr.vyber(NADOBY);
  const d = String(2 * Math.round(rr.cislo(d1, d2) / 2));
  const v = String(rr.cislo(v1, v2));
  return valecPriklad(id, u, 'd', d, v, j, 'bezVika', '3,14', {
    napoveda: 'Nádoba nemá víko: povrch je jedno dno a plášť, $S = \\pi \\cdot r^2 + 2 \\cdot \\pi \\cdot r \\cdot v$.',
    pokynNavic: `${nazev} má průměr dna ${d} ${Jt(j)} a výšku ${v} ${Jt(j)}. Nahoře je otevřený, víko nemá. ${otazka}`,
  });
}

// ---------------------------------------------------------------------------
// Splněno

/** Výška z objemu (v litrech), z pláště nebo z povrchu; čísla vybraná tak, aby výška vyšla hezky. */
function vyskaP(rr: Rng, id: string, u: Uroven): Priklad {
  const z = rr.vyber(['V', 'V', 'Spl', 'S'] as const);
  const j = rr.vyber(['cm', 'dm']);
  const dano: 'r' | 'd' = rr.dalsi() < 0.5 ? 'r' : 'd';
  const rx = rr.cislo(2, 12);
  const vx = rr.cislo(3, 30);
  const P = piInfo('3,14');
  // údaj spočítaný s π ≐ 3,14, výška pak vyjde přesně
  const k = z === 'V' ? r(rx * rx * vx) : z === 'Spl' ? r(2 * rx * vx) : r(2 * rx * rx + 2 * rx * vx);
  const Ux = kratR(k, P.x);
  const druh = z === 'V' ? 'objem' : 'obsah';
  const ju = z === 'V' ? `${j}3` : `${j}2`;
  const Utext = textR(Ux);
  const x = dano === 'r' ? String(rx) : String(2 * rx);
  const res = vyskaValcePostup(z, prectiV(bez(Utext), j, druh), dano, D(x, j));
  const jine = vyskaValcePostup(z, prectiV(bez(Utext), j, druh), dano, D(x, j), { pi: 'kalkulacka', mist: 4 }).vysl;
  const rxR = r(rx);
  const kand: [R | null | undefined, string, number?][] = [];
  if (z === 'V') {
    kand.push([delR(Ux, kratR(P.x, kratR(rxR, r(2)))), 'Obsah podstavy je $\\pi \\cdot r^2$: poloměr krát poloměr, ne krát dvě.']);
    if (dano === 'd') kand.push([delR(Ux, kratR(P.x, r(4 * rx * rx))), 'Do obsahu podstavy patří poloměr, ne průměr.']);
  } else if (z === 'Spl') {
    kand.push([delR(Ux, kratR(P.x, rxR)), 'Obvod podstavy je $2 \\cdot \\pi \\cdot r$. Nezapomněl/a jsi na dvojku?']);
  } else {
    kand.push([delR(Ux, kratR(P.dva, rxR)), 'Nejdřív od povrchu odečti obě podstavy. Zbude plášť a teprve ten vyděl obvodem podstavy.']);
    kand.push([delR(minusR(Ux, kratR(P.x, r(rx * rx))), kratR(P.dva, rxR)), 'Válec má dvě podstavy. Od povrchu odečti obě.']);
  }
  const rp = radaPi(res.vysl, jine);
  if (rp) kand.push(rp);
  const otazka = z === 'V' ? `Válec má objem ${Utext} ${Jt(ju)}` : z === 'Spl' ? `Plášť válce má obsah ${Utext} ${Jt(ju)}` : `Válec má povrch ${Utext} ${Jt(ju)}`;
  return priklad(
    id,
    u,
    res,
    `${otazka} a ${dano === 'r' ? 'poloměr' : 'průměr'} podstavy ${x} ${Jt(j)}. Jak je vysoký? ${pokynPi('3,14', false)}`,
    `${U(z === 'V' ? 'V' : z === 'Spl' ? 'S_{pl}' : 'S', Utext, ju)},\\quad ${U(dano, x, j)},\\quad v = \\;?`,
    z === 'V' ? 'Objem je obsah podstavy krát výška. Výška: $v = V : S_p$, kde $S_p = \\pi \\cdot r^2$.' : z === 'Spl' ? 'Plášť je obvod podstavy krát výška. Výška: $v = S_{pl} : (2 \\cdot \\pi \\cdot r)$.' : 'Od povrchu odečti obě podstavy, zbude plášť. Ten vyděl obvodem podstavy.',
    { valec: obrazekValce(dano, D(x, j), null, { vyskaText: 'v = ?' }).valec },
    rady(res.vysl, kand),
  );
}

/** Poloměr nebo průměr z objemu nebo pláště a výšky. */
function polomerP(rr: Rng, id: string, u: Uroven): Priklad {
  const z = rr.dalsi() < 0.6 ? 'V' : 'Spl';
  const j = rr.vyber(['cm', 'dm', 'm']);
  const hledam: 'r' | 'd' = rr.dalsi() < 0.6 ? 'r' : 'd';
  const rx = rr.cislo(2, 15);
  const vx = rr.cislo(2, 20);
  const P = piInfo('3,14');
  const Ux = kratR(z === 'V' ? r(rx * rx * vx) : r(2 * rx * vx), P.x);
  const druh = z === 'V' ? 'objem' : 'obsah';
  const ju = z === 'V' ? `${j}3` : `${j}2`;
  const Utext = textR(Ux);
  const res = polomerValcePostup(z, prectiV(bez(Utext), j, druh), D(String(vx), j), hledam);
  const kand: [R | null | undefined, string, number?][] = [];
  if (z === 'V') {
    kand.push([delR(Ux, kratR(P.x, r(vx))), 'To je $r^2$, druhá mocnina poloměru. Poloměr je její druhá odmocnina.']);
    if (hledam === 'd') kand.push([r(rx), 'To je poloměr. Průměr je dvakrát větší.']);
    else kand.push([r(2 * rx), 'To je průměr. Poloměr je jeho polovina.']);
  } else {
    kand.push([delR(Ux, r(vx)), 'To je obvod podstavy. Poloměr dostaneš, když ho ještě vydělíš $2\\pi$.']);
    if (hledam === 'd') kand.push([r(rx), 'To je poloměr. Průměr je dvakrát větší: $d = o : \\pi$.']);
    else kand.push([r(2 * rx), 'To je průměr. Poloměr: $r = o : (2\\pi)$.']);
  }
  const co = hledam === 'r' ? 'poloměr' : 'průměr';
  return priklad(
    id,
    u,
    res,
    `${z === 'V' ? `Válec má objem ${Utext} ${Jt(ju)}` : `Plášť válce má obsah ${Utext} ${Jt(ju)}`} a výšku ${vx} ${Jt(j)}. Jaký ${co} má podstava? ${pokynPi('3,14', false)}`,
    `${U(z === 'V' ? 'V' : 'S_{pl}', Utext, ju)},\\quad ${U('v', String(vx), j)},\\quad ${hledam} = \\;?`,
    z === 'V' ? 'Objem vyděl výškou, dostaneš obsah podstavy $\\pi \\cdot r^2$. Ten vyděl číslem π a odmocni.' : 'Plášť vyděl výškou, dostaneš obvod podstavy $2 \\cdot \\pi \\cdot r$. Pak $r = o : (2\\pi)$.',
    { valec: { r: rx, v: vx, popisR: hledam === 'r' ? 'r = ?' : undefined, popisD: hledam === 'd' ? 'd = ?' : undefined, popisV: `v = ${vx} ${Jt(j)}` } },
    rady(res.vysl, kand),
  );
}

/** Trubka: objem materiálu. */
function trubka(rr: Rng, id: string, u: Uroven): Priklad {
  const prumery = rr.dalsi() < 0.6;
  const rv = rr.cislo(2, 10);
  const Rv = rv + rr.cislo(1, 3);
  const [a, b] = prumery ? [2 * Rv, 2 * rv] : [Rv, rv];
  const delkaDm = rr.dalsi() < 0.5;
  const v = delkaDm ? String(rr.cislo(5, 30)) : String(rr.cislo(10, 100));
  const jv = delkaDm ? 'dm' : 'cm';
  const res = trubkaPostup(D(String(a), 'cm'), D(String(b), 'cm'), D(v, jv), prumery);
  const P = piInfo('3,14');
  const vx = delkaDm ? 10 * Number(v) : Number(v);
  const kand: [R | null | undefined, string, number?][] = [
    [kratR(P.x, r((Rv - rv) * (Rv - rv) * vx)), 'Pozor: $(R - r)^2$ není $R^2 - r^2$. Od obsahu velkého kruhu odečti obsah otvoru.'],
    [kratR(P.x, r(Rv * Rv * vx)), 'To je objem celého válce i s otvorem. Odečti objem otvoru.'],
  ];
  if (prumery) kand.push([kratR(P.x, r((a * a - b * b) * vx)), 'Do vzorce patří poloměry, ne průměry. Oba průměry vyděl dvěma.']);
  if (delkaDm) kand.push([kratR(P.x, r((Rv * Rv - rv * rv) * Number(v))), 'Délka je v decimetrech, poloměry v centimetrech. Převeď délku na centimetry.']);
  const rp = radaPi(res.vysl, trubkaPostup(D(String(a), 'cm'), D(String(b), 'cm'), D(v, jv), prumery, { pi: 'kalkulacka', mist: 4 }).vysl);
  if (rp) kand.push(rp);
  return priklad(
    id,
    u,
    res,
    `Trubka má ${prumery ? 'vnější průměr' : 'vnější poloměr'} ${a} cm, ${prumery ? 'vnitřní průměr' : 'vnitřní poloměr'} ${b} cm a délku ${v} ${Jt(jv)}. Kolik cm³ materiálu tvoří trubku? ${pokynPi('3,14', false)}`,
    `${U(prumery ? 'D' : 'R', String(a), 'cm')},\\quad ${U(prumery ? 'd' : 'r', String(b), 'cm')},\\quad ${U('v', v, jv)},\\quad V = \\;?`,
    'Podstava trubky je mezikruží: $S_p = \\pi \\cdot (R^2 - r^2)$. Objem je obsah podstavy krát délka.',
    { valec: { r: Rv, v: vx, lezi: true, vnitrni: rv, popisR: `${prumery ? 'D' : 'R'} = ${a} cm`, popisVnitrni: `${prumery ? 'd' : 'r'} = ${b} cm`, popisV: `v = ${v} ${Jt(jv)}` } },
    rady(res.vysl, kand),
  );
}

// ---------------------------------------------------------------------------
// Slovní úlohy

const P314 = r(314, 100);

const SLOVNI: Gen[] = [
  // plechovka: plech na výrobu = povrch
  (rr, id, u) => {
    const d = rr.vyber([6, 7, 8, 10]);
    const v = rr.vyber([8, 10, 11, 12]);
    const X = D(String(d), 'cm');
    const V = D(String(v), 'cm');
    const res = valecPostup('d', X, V, 'S');
    const sp = valecPostup('d', X, V, 'Spl', { mist: 6 }).vysl;
    return slovniP(
      id,
      u,
      `Plechovka má průměr ${d} cm a výšku ${v} cm. Kolik cm² plechu je potřeba na její výrobu (dno, víko i plášť)? Spoje nepočítej. ${pokynPi('3,14', false)}`,
      [{ nadpis: 'Plech na plechovku je celý povrch válce: dvě podstavy a plášť.', reseni: res }],
      NAP_S,
      obr('d', String(d), String(v), 'cm', 'S'),
      rady(res.vysl, [
        [sp, 'To je jen plášť. Přičti dno a víko.'],
        [valecPostup('d', X, V, 'bezVika', { mist: 6 }).vysl, 'Plechovka má dno i víko, podstavy jsou dvě.'],
        [valecPostup('r', X, V, 'S', { mist: 6 }).vysl, 'Do vzorce patří poloměr, ne průměr.'],
      ]),
    );
  },
  // sud: litry
  (rr, id, u) => {
    const d = rr.vyber([4, 5, 6, 8]);
    const v = rr.vyber([6, 8, 9, 10]);
    const X = D(String(d), 'dm');
    const V = D(String(v), 'dm');
    const res = valecPostup('d', X, V, 'V', { na: 'l', mist: 1 });
    const presne = valecPostup('d', X, V, 'V', { na: 'l', mist: 12 });
    return slovniP(
      id,
      u,
      `Sud tvaru válce má průměr dna ${d} dm a výšku ${v} dm. Kolik litrů vody se do něj vejde? ${pokynPi('3,14', zaokrouhleno(res, presne), 1)}`,
      [{ nadpis: 'Objem sudu je objem válce. Rozměry jsou v decimetrech, objem tedy vyjde v dm³, a to jsou litry.', reseni: res }],
      `${NAP_V} $1\\ \\text{dm}^3 = 1\\ \\text{l}$.`,
      obr('d', String(d), String(v), 'dm', 'V'),
      rady(res.vysl, [
        [valecPostup('r', X, V, 'V', { na: 'l', mist: 4 }).vysl, 'Do vzorce patří poloměr, ne průměr. Poloměr je polovina průměru.', 0.051],
        [valecPostup('d', X, V, 'Spl', { mist: 4 }).vysl, 'To je obsah pláště. Objem je obsah podstavy krát výška.', 0.051],
      ]),
    );
  },
  // bazén nebo vodojem: hektolitry (pracovní list: vodojem d = 4,2 m, voda 2,2 m → 304,64 hl)
  (rr, id, u) => {
    const vodojem = rr.dalsi() < 0.4;
    const d = vodojem ? rr.vyber(['4,2', '5', '6', '3,6']) : rr.vyber(['3', '3,6', '4', '4,5', '5']);
    const h = vodojem ? rr.vyber(['2,2', '2,5', '3', '1,8']) : rr.vyber(['0,8', '1', '1,2', '0,9']);
    const X = D(d, 'm');
    const V = D(h, 'm');
    const res = valecPostup('d', X, V, 'V', { na: 'hl' });
    const presne = valecPostup('d', X, V, 'V', { na: 'hl', mist: 12 });
    const m3 = valecPostup('d', X, V, 'V', { mist: 6 }).vysl;
    return slovniP(
      id,
      u,
      `${vodojem ? 'Vodojem' : 'Kruhový bazén'} má průměr ${d} m. Voda v něm sahá do výšky ${h} m. Kolik hektolitrů vody v něm je? ${pokynPi('3,14', zaokrouhleno(res, presne))}`,
      [{ nadpis: 'Voda má tvar válce, jeho výška je výška hladiny.', reseni: res }],
      `${NAP_V} Pak převeď: $1\\ \\text{m}^3 = 1000\\ \\text{l} = 10\\ \\text{hl}$.`,
      { valec: { ...obrazekValce('d', X, V).valec, popisV: undefined, voda: num(V.x), vodaText: `${h} m`, bezVika: true, v: num(V.x) * 1.35 } },
      rady(res.vysl, [
        [m3, 'To je objem v m³. Převeď na hektolitry: $1\\ \\text{m}^3 = 10\\ \\text{hl}$.', 0.0051],
        [kratR(m3, r(1000)), 'To jsou litry. Hektolitr je sto litrů.', 0.051],
        [valecPostup('r', X, V, 'V', { na: 'hl', mist: 4 }).vysl, 'Do vzorce patří poloměr, ne průměr.', 0.0051],
      ]),
    );
  },
  // omítka bazénu: dno a stěny, cena (pracovní list: d = 6 m, v = 2 m, 8,70 Kč/m² → 574 Kč)
  (rr, id, u) => {
    const d = rr.vyber([4, 5, 6]);
    const v = rr.vyber(['1,5', '2', '1,2']);
    const cena = rr.vyber(['8,7', '120', '85', '150']);
    const X = D(String(d), 'm');
    const V = D(v, 'm');
    const res = valecPostup('d', X, V, 'bezVika', { mist: 6 });
    const c = D(cena).x;
    const Kc = kratR(res.vysl, c);
    const z = zaokrouhli(Kc, 0);
    const kroky: Krok[] = [...res.kroky, { popis: `Omítnutí 1 m² stojí ${cena} Kč. Plochu vynásob cenou a zaokrouhli na celé koruny:`, latex: `${texR(res.vysl)} \\cdot ${texR(c)} ${rovna(z, Kc) ? '=' : '\\doteq'} ${texR(z)}` }];
    const posl = vlastni(kroky, `\\text{cena} \\doteq ${texR(z)}\\ \\text{Kč}`, z, null, res.zadaniTex);
    const S2 = valecPostup('d', X, V, 'S', { mist: 6 }).vysl;
    const pl = valecPostup('d', X, V, 'Spl', { mist: 6 }).vysl;
    return slovniP(
      id,
      u,
      `Kruhový bazén má průměr ${d} m a hloubku ${v} m. Zedník omítne dno a stěny bazénu. Za 1 m² si účtuje ${cena} Kč. Kolik zaplatíme? ${pokynPi('3,14', false)} Cenu zaokrouhli na celé koruny.`,
      [{ nadpis: 'Bazén nemá víko. Omítá se dno a plášť.', reseni: posl }],
      'Plocha je dno a plášť: $\\pi \\cdot r^2 + 2 \\cdot \\pi \\cdot r \\cdot v$. Vynásob ji cenou za 1 m².',
      obr('d', String(d), v, 'm', 'bezVika'),
      [],
      {
        o: {
          typ: 'velicina',
          hodnota: strR(z),
          jednotka: 'Kč',
          tex: `${texR(z)}\\ \\text{Kč}`,
          rady: rady(z, [
            [kratR(S2, c), 'Bazén nemá strop. Omítá se jen dno a stěny, jedna podstava.', 0.51],
            [kratR(pl, c), 'Omítá se i dno, nejen stěny.', 0.51],
          ]),
        },
        jednotka: 'Kč',
      },
    );
  },
  // válec silnice (TU Trnava: d = 1,5 m, šířka 3 m, 5 otáček → 70,65 m²)
  (rr, id, u) => {
    const d = rr.vyber(['1,2', '1,5', '1,6', '2']);
    const s = rr.vyber(['2', '2,5', '3']);
    const n = rr.vyber([5, 10, 20, 50]);
    const X = D(d, 'm');
    const V = D(s, 'm');
    const pl = valecPostup('d', X, V, 'Spl', { mist: 6 });
    const plocha = kratR(pl.vysl, r(n));
    const kroky: Krok[] = [...pl.kroky, { popis: `Za jednu otáčku válec uválcuje plochu svého pláště. Otáček je ${n}:`, latex: `${n} \\cdot ${texR(pl.vysl)} = ${texR(plocha)}` }];
    const res = vlastni(kroky, `S \\doteq ${texR(plocha)}\\ \\text{m}^2`, plocha, 'm2', pl.zadaniTex);
    return slovniP(
      id,
      u,
      `Silniční válec má průměr ${d} m a šířku ${s} m. Kolik m² silnice uválcuje, když se otočí ${n}krát? ${pokynPi('3,14', false)}`,
      [{ nadpis: 'Válec leží, jeho výška je šířka. Za jednu otáčku se o silnici otře celý plášť.', reseni: res }],
      'Za jednu otáčku válec uválcuje plochu pláště $2 \\cdot \\pi \\cdot r \\cdot v$. Vynásob počtem otáček.',
      obr('d', d, s, 'm', 'Spl', { lezi: true }),
      rady(plocha, [
        [pl.vysl, `To je plocha za jednu otáčku. Otáček je ${n}.`],
        [delR(plocha, r(2)), 'Obvod válce je $2 \\cdot \\pi \\cdot r$ (nebo $\\pi \\cdot d$). Nezapomněl/a jsi na dvojku?'],
        [kratR(plocha, r(2)), 'Obvod z průměru je $\\pi \\cdot d$, ne $2 \\cdot \\pi \\cdot d$.'],
      ]),
    );
  },
  // roura (MatemaTech: d = 30 cm, délka 4,5 m → plech 42 390 cm², 318 l)
  (rr, id, u) => {
    const d = rr.vyber([20, 30, 40, 50]);
    const L = rr.vyber(['2', '3', '4,5', '6']);
    const X = D(String(d), 'cm');
    const V = D(L, 'm');
    const res = valecPostup('d', X, V, 'Spl', { na: 'm2' });
    const presne = valecPostup('d', X, V, 'Spl', { na: 'm2', mist: 12 });
    return slovniP(
      id,
      u,
      `Roura má průměr ${d} cm a délku ${L} m. Svaří se z obdélníkového plechu. Kolik m² plechu je potřeba (bez spojů)? ${pokynPi('3,14', zaokrouhleno(res, presne))}`,
      [{ nadpis: 'Roura nemá dno ani víko. Je to jen plášť válce: obdélník obvod × délka.', reseni: res }],
      `${NAP_PL} Délku a průměr převeď na stejné jednotky.`,
      obr('d', String(d), L, 'cm', 'Spl', { lezi: true, jv: 'm' }),
      rady(res.vysl, [
        [valecPostup('d', X, V, 'S', { na: 'm2', mist: 4 }).vysl, 'Roura nemá podstavy. Počítej jen plášť.'],
        [delR(presne.vysl, r(2)), 'Obvod roury je $\\pi \\cdot d$ (nebo $2 \\cdot \\pi \\cdot r$). Nezapomněl/a jsi na dvojku?'],
        [kratR(presne.vysl, r(10000)), 'To je v cm². Převeď na m²: $1\\ \\text{m}^2 = 10\\,000\\ \\text{cm}^2$.', 0.51],
      ]),
    );
  },
  // odměrný válec (TU Trnava: r = 4 cm, 1 000 ml → 19,9 cm)
  (rr, id, u) => {
    const rx = rr.vyber([3, 4, 5]);
    const ml = rr.vyber([500, 750, 1000]);
    const X = D(String(rx), 'cm');
    const res = vyskaValcePostup('V', prectiV(`${ml} ml`, undefined, 'objem'), 'r', X, { mist: 1 });
    const presne = vyskaValcePostup('V', prectiV(`${ml} ml`, undefined, 'objem'), 'r', X, { mist: 12 });
    return slovniP(
      id,
      u,
      `Odměrný válec má vnitřní poloměr ${rx} cm. Nalijeme do něj ${ml} ml vody. Do jaké výšky voda sahá? ${pokynPi('3,14', zaokrouhleno(res, presne), 1)}`,
      [{ nadpis: 'Voda má tvar válce s poloměrem odměrného válce. Známe jeho objem, hledáme výšku.', reseni: res }],
      'Mililitr je cm³. Výška: $v = V : (\\pi \\cdot r^2)$.',
      { valec: { r: rx, v: num(res.vysl) * 1.3, voda: num(res.vysl), vodaText: 'v = ?', bezVika: true, popisR: `r = ${rx} cm` } },
      rady(res.vysl, [
        [r(Math.round((ml / (3.14 * 2 * rx)) * 10), 10), 'Obsah podstavy je $\\pi \\cdot r^2$: poloměr krát poloměr, ne krát dvě.', 0.051],
        [r(Math.round((ml / (3.14 * 4 * rx * rx)) * 10), 10), 'Ve vzorci je poloměr, ne průměr.', 0.051],
      ]),
    );
  },
  // betonový příklop (pracovní list: d = 1,2 m, 9 cm, 2 200 kg/m³ → 223,8 kg)
  (rr, id, u) => {
    const d = rr.vyber(['1', '1,2', '1,5']);
    const t = rr.vyber([8, 9, 10, 12]);
    const X = D(d, 'm');
    const V = D(String(t), 'cm');
    const res = valecPostup('d', X, V, 'V', { na: 'm3', mist: 6 });
    const m = kratR(res.vysl, r(2200));
    const z = zaokrouhli(m, 1);
    const kroky: Krok[] = [...res.kroky, { popis: 'Krychlový metr betonu má hmotnost 2 200 kg. Objem v m³ vynásob hmotností jednoho m³:', latex: `m = ${texR(res.vysl)} \\cdot 2200 ${rovna(z, m) ? '=' : '\\doteq'} ${texR(z)}` }];
    const posl = vlastni(kroky, `m \\doteq ${texR(z)}\\ \\text{kg}`, z, 'kg', res.zadaniTex);
    return slovniP(
      id,
      u,
      `Betonový příklop na studnu má tvar válce s průměrem ${d} m a tloušťkou ${t} cm. Jakou má hmotnost, když 1 m³ betonu váží 2 200 kg? ${pokynPi('3,14', false)} Hmotnost zaokrouhli na desetiny kilogramu.`,
      [{ nadpis: 'Příklop je nízký válec: tloušťka je jeho výška. Rozměry převeď na metry, aby objem vyšel v m³.', reseni: posl }],
      'Spočítej objem v m³ ($V = \\pi \\cdot r^2 \\cdot v$, tloušťka v metrech) a vynásob 2 200 kg.',
      obr('d', d, String(t), 'm', 'V', { jv: 'cm' }),
      [],
      {
        o: {
          typ: 'velicina',
          hodnota: strR(z),
          jednotka: 'kg',
          tex: `${texR(z)}\\ \\text{kg}`,
          rady: rady(z, [
            [kratR(m, r(100)), 'Tloušťku převeď na metry: $1\\ \\text{m} = 100\\ \\text{cm}$.', 0.51],
            [kratR(m, r(4)), 'Do vzorce patří poloměr, ne průměr.', 0.51],
          ]),
        },
        jednotka: 'kg',
      },
    );
  },
  // žlab: polovina pláště (pracovní list: d = 400 mm, 12 m, +5 % → 7,91 m²)
  (rr, id, u) => {
    const d = rr.vyber([20, 30, 40]);
    const L = rr.vyber([5, 8, 10, 12]);
    const proc = rr.dalsi() < 0.5;
    const X = D(String(d), 'cm');
    const V = D(String(L), 'm');
    const pl = valecPostup('d', X, V, 'Spl', { na: 'm2', mist: 6 });
    const pul = delR(pl.vysl, r(2));
    const kroky: Krok[] = [...pl.kroky, { popis: 'Žlab je polovina pláště:', latex: `${texR(pl.vysl)} : 2 = ${texR(pul)}` }];
    let vysl = pul;
    if (proc) {
      const s = kratR(pul, r(105, 100));
      const z = zaokrouhli(s, 2);
      kroky.push({ popis: 'Na spoje a odpad přidej 5 %, tedy vynásob číslem 1,05 a zaokrouhli na setiny:', latex: `${texR(pul)} \\cdot 1{,}05 ${rovna(z, s) ? '=' : '\\doteq'} ${texR(z)}` });
      vysl = z;
    } else if (!maMist(pul, 2)) {
      const z = zaokrouhli(pul, 2);
      kroky.push({ popis: 'Zaokrouhli na setiny:', latex: `${texR(pul)} \\doteq ${texR(z)}` });
      vysl = z;
    }
    const res = vlastni(kroky, `S \\doteq ${texR(vysl)}\\ \\text{m}^2`, vysl, 'm2', pl.zadaniTex);
    return slovniP(
      id,
      u,
      `Okapový žlab má tvar poloviny pláště válce s průměrem ${d} cm a je dlouhý ${L} m. Kolik m² plechu je na něj potřeba${proc ? ', když na spoje a odpad přidáme 5 %' : ''}? ${pokynPi('3,14', false)} Výsledek zaokrouhli na setiny.`,
      [{ nadpis: 'Žlab je půlka roury: polovina pláště válce. Průměr převeď na metry.', reseni: res }],
      `${NAP_PL} Žlab je jeho polovina.${proc ? ' Pak přidej 5 %.' : ''}`,
      obr('d', String(d), String(L), 'cm', 'Spl', { lezi: true, jv: 'm' }),
      rady(vysl, [
        [proc ? kratR(pl.vysl, r(105, 100)) : pl.vysl, 'Žlab je jen polovina pláště. Vyděl plášť dvěma.', 0.0051],
        proc ? [pul, 'Nezapomeň přidat 5 % na spoje a odpad.', 0.0051] : [null, ''],
      ]),
    );
  },
  // rovnostranný válec z poloměru (TU Trnava, pracovní list: výška se rovná průměru)
  (rr, id, u) => {
    const rx = rr.vyber([2, 3, 4, 5, 6, 10]);
    const co: CoV = rr.dalsi() < 0.5 ? 'S' : 'V';
    const X = D(String(rx), 'cm');
    const V = D(String(2 * rx), 'cm');
    const res = valecPostup('r', X, V, co, { predtim: [{ popis: 'Rovnostranný válec má výšku stejnou jako průměr podstavy:', latex: `v = d = 2 \\cdot r = 2 \\cdot ${rx} = ${2 * rx}` }] });
    return slovniP(
      id,
      u,
      `Rovnostranný válec je válec, jehož výška se rovná průměru podstavy. Vypočítej ${co === 'S' ? 'povrch' : 'objem'} rovnostranného válce s poloměrem ${rx} cm. ${pokynPi('3,14', false)}`,
      [{ reseni: res }],
      `Výška je $v = 2 \\cdot r$. ${co === 'S' ? NAP_S : NAP_V}`,
      { valec: { r: rx, v: 2 * rx, popisR: `r = ${rx} cm`, popisV: 'v = 2r', obsah: co === 'S' ? 'S = ?' : 'V = ?' } },
      rady(res.vysl, [
        [valecPostup('r', X, X, co, { mist: 6 }).vysl, 'Výška rovnostranného válce je průměr, ne poloměr: $v = 2 \\cdot r$.'],
        co === 'S' ? [valecPostup('r', X, V, 'Spl', { mist: 6 }).vysl, 'To je jen plášť. Přičti obě podstavy.'] : [valecPostup('r', X, V, 'Spl', { mist: 6 }).vysl, 'To je obsah pláště. Objem je $\\pi \\cdot r^2 \\cdot v$.'],
      ]),
    );
  },
  // rovnostranný válec z povrchu (TU Trnava, pracovní list: S = 650 cm² → r ≐ 5,87 cm)
  (rr, id, u) => {
    const S = rr.vyber(['650', '600', '500', '400', '1000']);
    const res = rovnostrannyPostup(prectiV(S, 'cm', 'obsah'), 'r', 'cm');
    return slovniP(
      id,
      u,
      `Rovnostranný válec (výška se rovná průměru podstavy) má povrch ${S} cm². Jaký má poloměr? ${pokynPi('3,14', true)}`,
      [{ reseni: res }],
      'Výška je $2r$, takže povrch je $2\\pi r^2 + 2\\pi r \\cdot 2r = 6\\pi r^2$. Odtud $r = \\sqrt{S : (6\\pi)}$.',
      { valec: { r: 1, v: 2, popisR: 'r = ?', popisV: 'v = 2r', obsah: `S = ${S} cm²` } },
      rady(res.vysl, [
        [zaokrouhli(sqrtR(delR(D(S).x, kratR(r(4), P314))), 4), 'Plášť rovnostranného válce je $2\\pi r \\cdot 2r = 4\\pi r^2$ a podstavy $2\\pi r^2$. Dohromady $6\\pi r^2$.'],
        [zaokrouhli(sqrtR(delR(D(S).x, kratR(r(2), P314))), 4), 'Výška je $2r$. Povrch je $6\\pi r^2$, ne jen podstavy.'],
      ]),
    );
  },
  // hrnek: mililitry
  (rr, id, u) => {
    const d = rr.vyber([7, 8, 9]);
    const v = rr.vyber([8, 9, 10]);
    const X = D(String(d), 'cm');
    const V = D(String(v), 'cm');
    const res = valecPostup('d', X, V, 'V', { na: 'ml', mist: 0 });
    const presne = valecPostup('d', X, V, 'V', { na: 'ml', mist: 12 });
    return slovniP(
      id,
      u,
      `Hrnek tvaru válce má vnitřní průměr ${d} cm a vnitřní výšku ${v} cm. Kolik mililitrů čaje se do něj vejde, když ho naplníme až po okraj? ${pokynPi('3,14', zaokrouhleno(res, presne), 0)}`,
      [{ nadpis: 'Čaj vyplní válec. Mililitr je krychlový centimetr.', reseni: res }],
      `${NAP_V} $1\\ \\text{ml} = 1\\ \\text{cm}^3$.`,
      obr('d', String(d), String(v), 'cm', 'V'),
      rady(res.vysl, [
        [valecPostup('r', X, V, 'V', { na: 'ml', mist: 4 }).vysl, 'Do vzorce patří poloměr, ne průměr. Poloměr je polovina průměru.', 0.51],
        [valecPostup('d', X, V, 'V', { na: 'l', mist: 6 }).vysl, 'To jsou litry. Výsledek napiš v mililitrech: $1\\ \\text{l} = 1000\\ \\text{ml}$.', 0.0051],
      ]),
    );
  },
];
const slovni: Gen = (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u);

/** Přibližná druhá odmocnina (pro rady). */
function sqrtR(x: R): R {
  return r(Math.round(Math.sqrt(num(x)) * 10000), 10000);
}

// ---------------------------------------------------------------------------
// Typy a úrovně

type Tabulka = Record<Uroven, [string, number, Gen][]>;

const TAB: Tabulka = {
  1: [
    ['pojmy', 0.3, pojmy],
    ['plastRozmer', 0.2, plastRozmer],
    ['podstava', 0.2, podstava],
    ['objemZ', 0.3, objemZ],
  ],
  2: [
    ['objem', 0.25, objem],
    ['plast', 0.15, plast],
    ['povrch', 0.25, povrch],
    ['litry', 0.2, litry],
    ['bezVika', 0.15, bezVika],
  ],
  3: [
    ['vyska', 0.2, vyskaP],
    ['polomer', 0.15, polomerP],
    ['trubka', 0.1, trubka],
    ['slovni', 0.55, slovni],
  ],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed);
  rr.dalsi();
  const typ = vyberTyp(rr, TAB[uroven].map(([k, v]) => [k, v] as [string, number]), volby.typ);
  const g = TAB[uroven].find(([k]) => k === typ)![2];
  return g(rr, `va${uroven}-${typ}-${seed}`, uroven);
}

/** Pro testy: typy podle úrovní. */
export const TYPY = Object.fromEntries(Object.entries(TAB).map(([u, t]) => [u, t.map(([k]) => k)]));
export const POCET_SLOVNICH = SLOVNI.length;
/** Pro testy: konkrétní slovní úloha. */
export const slovniUloha = (i: number, seed: number) => SLOVNI[i](rng(seed), `va3-slovni${i}-${seed}`, 3);
export type { ObrazekValce };
