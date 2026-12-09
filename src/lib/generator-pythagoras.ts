// Generátor příkladů k tématu 2.24: Pythagorova věta. Úrovně odpovídají metodické podpoře RVP ZV
// (MAT-MAT-002-ZV9-005): Na začátku „Určí obsah a obvod mřížového útvaru ve čtvercové síti.“,
// Na cestě „Využívá Pythagorovu větu.“, Splněno „Řeší úlohy včetně úloh z reálného světa, které
// zahrnují použití Pythagorovy věty.“
// Na webu:
//   1 = Na začátku – přepona a odvěsna z pythagorejských trojic (výsledek celé číslo), délka úsečky
//       ve čtvercové síti, obsahy čtverců nad stranami
//   2 = Na cestě   – odmocnina nevyjde přesně (zaokrouhlení), desetinná čísla, obrácená věta
//       (je trojúhelník pravoúhlý?), úsečka v síti se zaokrouhlením
//   3 = Splněno    – úhlopříčka obdélníku a čtverce, výška rovnoramenného a rovnostranného
//       trojúhelníku, strany v různých jednotkách a slovní úlohy (žebřík, drak, stožár, park,
//       obrazovka v palcích, řeka)

import { r, strR, texR, textR, type R } from './mocniny-deseti.ts';
import { jednotka, type Jednotka } from './jednotky.ts';
import { odvesnaPostup, preponaPostup, resPy, textL, type ObrazekP, type ReseniP, type ZadaniPy } from './pythagoras.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

/** Primitivní pythagorejské trojice s přeponou do 50 (Wikipedie: Pythagorean triple). */
export const TROJICE: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [12, 35, 37],
  [9, 40, 41],
];

/** Číslo n/10^d jako zápis pro resPy: „2,5“. */
const zd = (n: number, d = 0) => textR(r(n, 10 ** d)).replace(/ /g, '');
const jeCtverec = (n: number) => Number.isInteger(Math.sqrt(n));

/** Trojice vynásobená tak, aby přepona nepřesáhla max; odvěsny náhodně prohozené. */
function trojice(rr: Rng, max = 100): [number, number, number] {
  const moznosti = TROJICE.filter((t) => t[2] <= max);
  const [a, b, c] = rr.vyber(moznosti);
  const k = rr.cislo(1, Math.max(1, Math.floor(max / c)));
  return rr.dalsi() < 0.5 ? [a * k, b * k, c * k] : [b * k, a * k, c * k];
}

function odpovedV(res: ReseniP): Odpoved {
  const j = jednotka(res.jednotka!);
  return { typ: 'velicina', hodnota: strR(res.vysl), jednotka: j.id, tex: `${texR(res.vysl)}\\ ${j.tex}` };
}

const NAP_PREPONA = 'Přepona leží proti pravému úhlu. Umocni obě odvěsny, sečti je a z výsledku vypočítej druhou odmocninu: $c = \\sqrt{a^2 + b^2}$.';
const NAP_ODVESNA = 'U odvěsny se odčítá: od druhé mocniny přepony odečti druhou mocninu známé odvěsny a výsledek odmocni: $a = \\sqrt{c^2 - b^2}$.';
const NAP_ZAOKR = 'Odmocninu spočítej na kalkulačce a zaokrouhli až na konci. Výsledek zkontroluj: přepona je nejdelší strana, odvěsna je kratší než přepona.';
const NAP_SIT = 'Úsečka je přepona pravoúhlého trojúhelníku. Odvěsny vedou po čarách sítě: spočítej čtverečky vodorovně a svisle.';
const NAP_CTVERCE = 'Obsah čtverce nad přeponou je roven součtu obsahů čtverců nad odvěsnami: $S_c = S_a + S_b$.';
const NAP_OBRACENA = 'Nejdelší strana by musela být přepona. Porovnej druhou mocninu nejdelší strany se součtem druhých mocnin dvou kratších stran.';

/** Příklad s pokynem a obrázkem (bez slovní úlohy). */
function zObrazku(id: string, u: Uroven, z: ZadaniPy, pokyn: string, zobrazeniTex: string, napoveda: string): Priklad {
  const x = resPy(z);
  return {
    id,
    uroven: u,
    pokyn,
    zadaniTex: x.r.zadaniTex,
    zobrazeniTex,
    odpoved: odpovedV(x.r),
    reseni: [{ reseni: x.r }],
    jednotka: jednotka(x.r.jednotka!).text,
    obrazek: x.obrazek,
    napoveda,
  };
}

const zaokrPokyn = (z: ZadaniPy) => ('zaokrouhlit' in z && z.zaokrouhlit !== undefined ? z.zaokrouhlit : 1);
const tL = (s: string, j: string) => `${s.replace(',', '{,}')}\\ ${jednotka(j).tex}`;

function preponaP(id: string, u: Uroven, a: string, b: string, j: string, presne: boolean): Priklad {
  const z: ZadaniPy = { typ: 'prepona', a, b, jednotka: j };
  return zObrazku(
    id,
    u,
    z,
    `Vypočítej délku přepony c pravoúhlého trojúhelníku.${presne ? '' : ` Výsledek zaokrouhli ${zaokrPokyn(z) === 1 ? 'na desetiny' : 'na setiny'}.`}`,
    `a = ${tL(a, j)},\\quad b = ${tL(b, j)},\\quad c = \\;?`,
    presne ? NAP_PREPONA : NAP_ZAOKR,
  );
}

function odvesnaP(id: string, u: Uroven, c: string, b: string, j: string, presne: boolean): Priklad {
  return zObrazku(
    id,
    u,
    { typ: 'odvesna', c, b, jednotka: j },
    `Vypočítej délku odvěsny a pravoúhlého trojúhelníku s přeponou c.${presne ? '' : ' Výsledek zaokrouhli na desetiny.'}`,
    `c = ${tL(c, j)},\\quad b = ${tL(b, j)},\\quad a = \\;?`,
    presne ? NAP_ODVESNA : NAP_ZAOKR,
  );
}

// ---------------------------------------------------------------------------
// Úroveň 1

function prepona(rr: Rng, id: string, u: Uroven): Priklad {
  const [a, b] = trojice(rr, rr.dalsi() < 0.6 ? 30 : 100);
  return preponaP(id, u, String(a), String(b), rr.vyber(['cm', 'm', 'dm', 'mm']), true);
}

function odvesna(rr: Rng, id: string, u: Uroven): Priklad {
  const [, b, c] = trojice(rr, rr.dalsi() < 0.6 ? 30 : 100);
  return odvesnaP(id, u, String(c), String(b), rr.vyber(['cm', 'm', 'dm', 'mm']), true);
}

function mrizka(rr: Rng, id: string, u: Uroven, presne = true): Priklad {
  let dx: number;
  let dy: number;
  if (presne) [dx, dy] = rr.vyber([[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [9, 12], [12, 9]] as [number, number][]);
  else {
    do {
      dx = rr.cislo(1, 8);
      dy = rr.cislo(1, 8);
    } while (jeCtverec(dx * dx + dy * dy));
  }
  return zObrazku(
    id,
    u,
    { typ: 'mrizka', dx, dy },
    `Jeden čtvereček sítě má stranu 1 cm. Jak dlouhá je úsečka AB?${presne ? '' : ' Výsledek zaokrouhli na desetiny.'}`,
    '|AB| = \\;?',
    NAP_SIT,
  );
}

function ctverce(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm2', 'dm2', 'm2']);
  const sa = rr.cislo(2, 60);
  const sb = rr.cislo(2, 60);
  const t = rr.dalsi();
  const z: ZadaniPy = t < 0.5 ? { typ: 'ctverce', sa: String(sa), sb: String(sb), jednotka: j } : { typ: 'ctverce', sb: String(sb), sc: String(sa + sb), jednotka: j };
  const x = resPy(z);
  const T = jednotka(j).tex;
  return {
    id,
    uroven: u,
    pokyn: t < 0.5 ? 'Nad stranami pravoúhlého trojúhelníku jsou čtverce. Jaký obsah má čtverec nad přeponou?' : 'Nad stranami pravoúhlého trojúhelníku jsou čtverce. Jaký obsah má čtverec nad druhou odvěsnou?',
    zadaniTex: x.r.zadaniTex,
    zobrazeniTex: t < 0.5 ? `S_a = ${sa}\\ ${T},\\quad S_b = ${sb}\\ ${T},\\quad S_c = \\;?` : `S_b = ${sb}\\ ${T},\\quad S_c = ${sa + sb}\\ ${T},\\quad S_a = \\;?`,
    odpoved: odpovedV(x.r),
    reseni: [{ reseni: x.r }],
    jednotka: jednotka(j).text,
    obrazek: x.obrazek,
    napoveda: NAP_CTVERCE,
  };
}

// ---------------------------------------------------------------------------
// Úroveň 2

function zaokrouhli(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'm', 'dm']);
  if (rr.dalsi() < 0.55) {
    let a: number;
    let b: number;
    do {
      a = rr.cislo(2, 20);
      b = rr.cislo(2, 20);
    } while (jeCtverec(a * a + b * b));
    return preponaP(id, u, String(a), String(b), j, false);
  }
  let c: number;
  let b: number;
  do {
    c = rr.cislo(5, 30);
    b = rr.cislo(2, c - 1);
  } while (jeCtverec(c * c - b * b));
  return odvesnaP(id, u, String(c), String(b), j, false);
}

function desetinne(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'm', 'dm']);
  const odv = rr.dalsi() < 0.45;
  if (rr.dalsi() < 0.45) {
    // trojice zmenšená na desetiny: 0,6; 0,8; 1 nebo 1,5; 2; 2,5
    const [a, b, c] = trojice(rr, 50);
    const k = rr.vyber([1, 2, 5]);
    const d = (x: number) => zd(x * k, 1);
    return odv ? odvesnaP(id, u, d(c), d(b), j, true) : preponaP(id, u, d(a), d(b), j, true);
  }
  for (;;) {
    const a = rr.cislo(5, 99);
    const b = rr.cislo(5, 99);
    // žádné příliš ploché trojúhelníky
    if (Math.min(a, b) * 4 < Math.max(a, b)) continue;
    if (odv) {
      const [m, n] = a > b ? [a, b] : [b, a];
      if (m === n || jeCtverec(m * m - n * n)) continue;
      return odvesnaP(id, u, zd(m, 1), zd(n, 1), j, false);
    }
    if (jeCtverec(a * a + b * b)) continue;
    return preponaP(id, u, zd(a, 1), zd(b, 1), j, false);
  }
}

function pravouhly(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'm', 'mm', 'dm']);
  let s: number[];
  let d = 0;
  const ano = rr.dalsi() < 0.5;
  if (ano) {
    s = trojice(rr, 100);
    if (rr.dalsi() < 0.25) d = 1;
  } else {
    const t = rr.dalsi();
    if (t < 0.6) {
      // téměř pythagorejská trojice: jedna strana o 1 jinak
      s = trojice(rr, 60);
      const i = rr.cislo(0, 2);
      s[i] += rr.dalsi() < 0.5 ? 1 : -1;
    } else {
      do {
        s = [rr.cislo(3, 15), rr.cislo(3, 15), rr.cislo(3, 15)];
        s.sort((x, y) => x - y);
      } while (s[0] + s[1] <= s[2] || s[0] * s[0] + s[1] * s[1] === s[2] * s[2]);
    }
  }
  // zamíchat pořadí, aby nejdelší strana nebyla vždy poslední
  for (let i = s.length - 1; i > 0; i--) {
    const k = rr.cislo(0, i);
    [s[i], s[k]] = [s[k], s[i]];
  }
  const strany = s.map((x) => zd(x, d)) as [string, string, string];
  const x = resPy({ typ: 'pravouhly', strany, jednotka: j });
  return {
    id,
    uroven: u,
    pokyn: 'Je trojúhelník s těmito délkami stran pravoúhlý?',
    zadaniTex: x.r.zadaniTex,
    zobrazeniTex: strany.map((t) => tL(t, j)).join(',\\quad '),
    odpoved: { typ: 'anoNe', ano: !!x.r.pravouhly },
    reseni: [{ reseni: x.r }],
    napoveda: NAP_OBRACENA,
  };
}

// ---------------------------------------------------------------------------
// Úroveň 3

/** Slovní úloha z výsledku resPy nebo z vlastního postupu. */
function slovniP(id: string, u: Uroven, text: string, uvaha: string, res: ReseniP, napoveda: string, obrazek?: ObrazekP, dalsi?: { nadpis: string; reseni: ReseniP }): Priklad {
  const posledni = dalsi?.reseni ?? res;
  return {
    id,
    uroven: u,
    slovni: text,
    zadaniTex: res.zadaniTex,
    odpoved: odpovedV(posledni),
    reseni: [{ nadpis: uvaha, reseni: res }, ...(dalsi ? [{ nadpis: dalsi.nadpis, reseni: dalsi.reseni }] : [])],
    jednotka: posledni.jednotka === 'in' ? 'palců' : jednotka(posledni.jednotka!).text,
    obrazek,
    napoveda,
  };
}

function uhlopricka(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'm', 'dm']);
  const t = rr.dalsi();
  let z: ZadaniPy;
  let text: string;
  if (t < 0.35) {
    const [a, b] = trojice(rr, 60);
    z = { typ: 'uhlopricka', a: String(a), b: String(b), jednotka: j };
    text = `Obdélník má strany ${a} ${j} a ${b} ${j}. Jak dlouhá je jeho úhlopříčka?`;
  } else if (t < 0.7) {
    let a: number;
    let b: number;
    do {
      a = rr.cislo(12, 90);
      b = rr.cislo(12, 90);
    } while (a === b || jeCtverec(a * a + b * b));
    z = { typ: 'uhlopricka', a: zd(a, 1), b: zd(b, 1), jednotka: j };
    text = `Obdélník má strany ${zd(a, 1)} ${j} a ${zd(b, 1)} ${j}. Jak dlouhá je jeho úhlopříčka? Výsledek zaokrouhli na desetiny.`;
  } else {
    const a = rr.cislo(2, 25);
    z = { typ: 'uhlopricka', a: String(a), jednotka: j };
    text = `Čtverec má stranu ${a} ${j}. Jak dlouhá je jeho úhlopříčka? Výsledek zaokrouhli na desetiny.`;
  }
  const x = resPy(z);
  return slovniP(id, u, text, 'Úhlopříčka rozdělí obdélník (čtverec) na dva pravoúhlé trojúhelníky. Úhlopříčka je jejich přepona, strany jsou odvěsny.', x.r, 'Úhlopříčka je přepona pravoúhlého trojúhelníku, jehož odvěsny jsou strany obdélníku: $u = \\sqrt{a^2 + b^2}$.', x.obrazek);
}

function vyska(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'm', 'dm']);
  const t = rr.dalsi();
  let z: ZadaniPy;
  let text: string;
  if (t < 0.4) {
    const [a, , c] = trojice(rr, 50);
    z = { typ: 'vyska', zaklad: String(2 * a), rameno: String(c), jednotka: j };
    text = `Rovnoramenný trojúhelník má základnu ${2 * a} ${j} a ramena ${c} ${j}. Jak dlouhá je jeho výška na základnu?`;
  } else if (t < 0.7) {
    let zk: number;
    let ra: number;
    // v² = r² − (z/2)² = (4r² − z²) / 4 není druhá mocnina racionálního čísla
    do {
      zk = rr.cislo(4, 30);
      ra = rr.cislo(Math.floor(zk / 2) + 1, 30);
    } while (jeCtverec(4 * ra * ra - zk * zk));
    z = { typ: 'vyska', zaklad: String(zk), rameno: String(ra), jednotka: j };
    text = `Rovnoramenný trojúhelník má základnu ${zk} ${j} a ramena ${ra} ${j}. Jak dlouhá je jeho výška na základnu? Výsledek zaokrouhli na desetiny.`;
  } else {
    const a = rr.cislo(2, 20);
    z = { typ: 'vyskaRovnostranny', a: String(a), jednotka: j };
    text = `Rovnostranný trojúhelník má stranu ${a} ${j}. Jak dlouhá je jeho výška? Výsledek zaokrouhli na desetiny.`;
  }
  const napoveda = 'Výška rozdělí trojúhelník na dva pravoúhlé trojúhelníky. Přeponou je rameno, jednou odvěsnou je polovina základny. Výška je druhá odvěsna.';
  const x = resPy(z);
  return slovniP(id, u, text, 'Výška na základnu dopadá do středu základny a svírá s ní pravý úhel. Vzniknou dva shodné pravoúhlé trojúhelníky.', x.r, napoveda, x.obrazek);
}

function jednotkyP(rr: Rng, id: string, u: Uroven): Priklad {
  // strany v cm, jedna nebo dvě zapsané v mm nebo dm
  const ano = rr.dalsi() < 0.5;
  const s = trojice(rr, 60);
  if (!ano) s[rr.cislo(0, 2)] += rr.dalsi() < 0.5 ? 1 : -1;
  const zapis = (x: number): string => {
    const t = rr.dalsi();
    if (t < 0.35) return `${x * 10} mm`;
    if (t < 0.6) return `${zd(x, 1)} dm`;
    return `${x} cm`;
  };
  const strany = s.map(zapis) as [string, string, string];
  if (strany.every((t) => t.endsWith(strany[0].slice(-2)))) strany[0] = `${s[0] * 10} mm`;
  if (strany.every((t) => t.endsWith('mm'))) strany[1] = `${s[1]} cm`;
  const x = resPy({ typ: 'pravouhly', strany });
  return {
    id,
    uroven: u,
    pokyn: 'Je trojúhelník s těmito délkami stran pravoúhlý?',
    zadaniTex: x.r.zadaniTex,
    zobrazeniTex: strany.map((t) => { const [c, jj] = t.split(' '); return tL(c, jj); }).join(',\\quad '),
    odpoved: { typ: 'anoNe', ano: !!x.r.pravouhly },
    reseni: [{ reseni: x.r }],
    napoveda: 'Nejdřív převeď všechny strany na stejnou jednotku. Pak porovnej druhou mocninu nejdelší strany se součtem druhých mocnin dvou kratších.',
  };
}

type Sablona = (rr: Rng, id: string, u: Uroven) => Priklad;

const m = jednotka('m');
const L = (x: R, j: Jednotka = m) => textL(x, j);

const SLOVNI: Sablona[] = [
  // žebřík opřený o zeď: hledáme výšku
  (rr, id, u) => {
    const delka = rr.cislo(30, 60);
    const pata = rr.cislo(6, Math.min(20, delka - 5));
    const c = r(delka, 10);
    const b = r(pata, 10);
    const res = odvesnaPostup(c, b, { jednotka: m, pismena: { c: 'z', a: 'v', b: 'p' }, uvod: 'Žebřík, zeď a zem tvoří pravoúhlý trojúhelník s pravým úhlem u paty zdi. Žebřík $z$ je přepona, výška $v$ na zdi a vzdálenost paty $p$ od zdi jsou odvěsny. Podle Pythagorovy věty je $z^2 = v^2 + p^2$, a proto:' });
    return slovniP(
      id,
      u,
      `Žebřík dlouhý ${L(c)} je opřený o svislou zeď. Jeho pata stojí ${L(b)} od zdi. Do jaké výšky žebřík na zdi dosáhne? Výsledek zaokrouhli na desetiny metru.`,
      'Žebřík je přepona, výška na zdi je odvěsna. Hledáme odvěsnu.',
      res,
      NAP_ODVESNA,
      { typ: 'trojuhelnik', a: Number(pata) / 10, b: Number(strR(res.vysl)), popisky: [L(b), 'v = ?', L(c)] },
    );
  },
  // drak na šňůře
  (rr, id, u) => {
    const [a, b, c] = rr.vyber([[30, 40, 50], [24, 32, 40], [36, 48, 60], [18, 24, 30], [15, 36, 39], [20, 48, 52], [16, 30, 34], [21, 72, 75]] as [number, number, number][]);
    const res = odvesnaPostup(r(c), r(a), { jednotka: m, pismena: { c: 's', a: 'v', b: 'd' }, uvod: 'Šňůra, svislice pod drakem a zem tvoří pravoúhlý trojúhelník. Šňůra $s$ je přepona, výška $v$ a vodorovná vzdálenost $d$ jsou odvěsny. Z $s^2 = v^2 + d^2$ plyne:' });
    return slovniP(
      id,
      u,
      `Petr pouští draka na napnuté šňůře dlouhé ${c} m. Drak je přesně nad místem, které je od Petrovy ruky vodorovně vzdálené ${a} m. Jak vysoko nad Petrovou rukou drak letí?`,
      'Šňůra je přepona, výška draka a vodorovná vzdálenost jsou odvěsny.',
      res,
      NAP_ODVESNA,
      { typ: 'trojuhelnik', a, b, popisky: [`${a} m`, 'v = ?', `${c} m`] },
    );
  },
  // kotevní lano stožáru
  (rr, id, u) => {
    let h: number;
    let d: number;
    do {
      h = rr.cislo(6, 20);
      d = rr.cislo(3, 12);
    } while (jeCtverec(h * h + d * d));
    const res = preponaPostup(r(h), r(d), { jednotka: m, pismena: { c: 'l', a: 'h', b: 'd' }, uvod: 'Stožár, zem a lano tvoří pravoúhlý trojúhelník s pravým úhlem u paty stožáru. Lano $l$ je přepona, výška $h$ a vzdálenost $d$ jsou odvěsny:' });
    return slovniP(
      id,
      u,
      `Svislý stožár je vysoký ${h} m. Z jeho vrcholu vede napnuté lano do kolíku v zemi ${d} m od paty stožáru. Jak dlouhé je lano? Výsledek zaokrouhli na desetiny metru.`,
      'Stožár a zem svírají pravý úhel. Lano je přepona.',
      res,
      NAP_PREPONA,
      { typ: 'trojuhelnik', a: d, b: h, popisky: [`${d} m`, `${h} m`, 'l = ?'] },
    );
  },
  // zkratka přes park
  (rr, id, u) => {
    const [a, b, c] = rr.vyber([[30, 40, 50], [60, 80, 100], [50, 120, 130], [80, 150, 170], [70, 240, 250], [200, 210, 290], [90, 120, 150], [45, 60, 75]] as [number, number, number][]);
    const res = preponaPostup(r(a), r(b), { jednotka: m, pismena: { c: 'u', a: 'a', b: 'b' }, uvod: 'Úhlopříčka $u$ rozdělí obdélníkový park na dva pravoúhlé trojúhelníky. Strany parku jsou odvěsny, cesta úhlopříčkou je přepona:' });
    const dalsi: ReseniP = {
      kroky: [
        { popis: 'Cesta kolem parku vede podél dvou stran:', latex: `${a} + ${b} = ${a + b}` },
        { popis: 'Odečti délku cesty úhlopříčkou:', latex: `${a + b} - ${c} = ${a + b - c}` },
      ],
      zadaniTex: res.zadaniTex,
      zaverTex: `${a + b} - ${c} = ${a + b - c}\\ \\text{m}`,
      presne: r(a + b - c),
      vysl: r(a + b - c),
      jednotka: 'm',
    };
    return slovniP(
      id,
      u,
      `Park má tvar obdélníku ${a} m × ${b} m. Z jednoho rohu do protějšího se dá jít kolem dvou stran, nebo rovnou cestou úhlopříčkou. O kolik metrů je cesta úhlopříčkou kratší?`,
      'Nejdřív spočítáme délku úhlopříčky. Je to přepona pravoúhlého trojúhelníku se stranami parku jako odvěsnami.',
      res,
      'Úhlopříčka: $u = \\sqrt{a^2 + b^2}$. Cesta kolem měří $a + b$. Výsledek je rozdíl obou cest.',
      { typ: 'obdelnik', a: b, b: a, popisky: [`${b} m`, `${a} m`, 'u = ?'] },
      { nadpis: 'Pak porovnáme obě cesty.', reseni: dalsi },
    );
  },
  // úhlopříčka obrazovky v palcích
  (rr, id, u) => {
    const t = rr.cislo(30, 75);
    const sirka = zd(16 * t, 1);
    const vyska = zd(9 * t, 1);
    const x = resPy({ typ: 'televize', sirka, vyska });
    return slovniP(
      id,
      u,
      `Obrazovka televize má šířku ${sirka} cm a výšku ${vyska} cm. Velikost obrazovky se udává délkou úhlopříčky v palcích (1 palec = 2,54 cm). Kolik palců má tahle obrazovka? Zaokrouhli na celé palce.`,
      'Úhlopříčka obrazovky je přepona pravoúhlého trojúhelníku, jehož odvěsny jsou šířka a výška. Výsledek v centimetrech pak převedeme na palce.',
      x.r,
      'Spočítej úhlopříčku v centimetrech: $u = \\sqrt{a^2 + b^2}$. Pak ji vyděl číslem $2{,}54$ a zaokrouhli až na konci.',
      x.obrazek,
    );
  },
  // plavec a proud
  (rr, id, u) => {
    let w: number;
    let d: number;
    do {
      w = rr.cislo(20, 80);
      d = rr.cislo(5, 40);
    } while (jeCtverec(w * w + d * d));
    const res = preponaPostup(r(w), r(d), { jednotka: m, pismena: { c: 's', a: 'w', b: 'd' }, uvod: 'Šířka řeky $w$ (kolmo ke břehu) a snesení po proudu $d$ jsou odvěsny pravoúhlého trojúhelníku. Skutečná dráha $s$ je přepona:' });
    return slovniP(
      id,
      u,
      `Řeka je široká ${w} m. Plavec plave kolmo k břehu, ale proud ho snese o ${d} m po proudu. Jakou vzdálenost ve skutečnosti uplave, když plave po přímce? Výsledek zaokrouhli na desetiny metru.`,
      'Šířka řeky a snesení proudem svírají pravý úhel. Skutečná dráha je přepona.',
      res,
      NAP_PREPONA,
      { typ: 'trojuhelnik', a: d, b: w, popisky: [`${d} m`, `${w} m`, 's = ?'] },
    );
  },
];

function slovni(rr: Rng, id: string, u: Uroven): Priklad {
  return rr.vyber(SLOVNI)(rr, id, u);
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'prepona' | 'odvesna' | 'mrizka' | 'ctverce' | 'zaokrouhli' | 'desetinne' | 'pravouhly' | 'mrizkaZaokr' | 'uhlopricka' | 'vyska' | 'jednotky' | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { prepona, odvesna, mrizka: (rr, id, u) => mrizka(rr, id, u, true), ctverce },
  2: { zaokrouhli, desetinne, pravouhly, mrizkaZaokr: (rr, id, u) => mrizka(rr, id, u, false) },
  3: { uhlopricka, vyska, jednotky: jednotkyP, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['prepona', 0.3], ['odvesna', 0.3], ['mrizka', 0.2], ['ctverce', 0.2]],
  2: [['zaokrouhli', 0.3], ['desetinne', 0.25], ['pravouhly', 0.3], ['mrizkaZaokr', 0.15]],
  3: [['uhlopricka', 0.2], ['vyska', 0.2], ['jednotky', 0.15], ['slovni', 0.45]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const rr = rng(seed);
  const t = rr.dalsi();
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
  return TYPY[uroven][typ]!(rr, `py${uroven}-${typ}-${seed}`, uroven);
}
