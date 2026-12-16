// Generátor příkladů k tématu 2.59: nepřímá úměrnost a kvadratická funkce y = ax² jako funkce.
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-005-ZV9-019 „Řeší reálné problémy pomocí funkcí.“):
//   Na začátku  „Rozpozná závislost mezi dvěma veličinami.“, „Vyčte z tabulky nebo grafu závislosti
//               požadované informace.“
//   Na cestě    „Sestaví tabulku vyjadřující vztah závislosti dvou veličin podle daného předpisu.“,
//               „Přiřadí tabulku funkčních hodnot k příslušnému grafu funkce a naopak.“
//   Splněno     „Přiřadí funkci (lineární, nepřímá úměrnost a ryze kvadratická) vyjádřenou předpisem
//               k příslušnému grafu nebo tabulce a naopak.“, „Využívá znalosti o funkcích k řešení
//               reálných problémů.“
// Na webu:
//   1 = Na začátku – hodnota funkce y = k/x a y = ax² (+ c) dosazením, hodnota a x přečtené z grafu
//       hyperboly a paraboly, druh funkce podle předpisu, druh závislosti ze situace (přímá, nepřímá
//       úměrnost, kvadratická funkce)
//   2 = Na cestě   – tabulka podle předpisu, který graf patří k tabulce, leží bod na grafu?, vlastnosti
//       grafu (kvadranty hyperboly, parabola nahoru/dolů a vrchol, kde roste a kde klesá)
//   3 = Splněno    – předpis z bodu a z grafu, který předpis patří ke grafu, který graf patří k předpisu,
//       druh funkce z tabulky, pro která x má funkce danou hodnotu, slovní úlohy (doba jízdy a rychlost,
//       dělníci, obsah čtverce, volný pád, záhon s daným obsahem)

import {
  druhPredpisuPostup,
  dosazeni,
  grafKPredpisuPostup,
  grafNK,
  hodnota,
  hodnotaPostup,
  hodnotaXPostup,
  MOZNOSTI_DRUHU,
  naGrafuPostup,
  nk,
  predpisKGrafuPostup,
  prectiNK,
  tabulkaDruhPostup,
  tabulkaPostup,
  textNK,
  texNK,
  texZakladNK,
  vlastnostiPostup,
  zBoduPostup,
  type NK,
  type ReseniNK,
} from './neprima-kvadraticka.ts';
import { hodnotaPresne, priradTabulkuPostup, prectiFunkci, textPredpisu, type FunkceP } from './funkce.ts';
import { tc, textCisla, texTabulky, type BodG } from './linearni-funkce.ts';
import { zkrat, zl, type Krok, type Zlomek } from './zlomky.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
const $ = (t: string) => `$${t}$`;

// ---------------------------------------------------------------------------
// Pomocné funkce

function priklad(id: string, u: Uroven, x: Omit<Priklad, 'id' | 'uroven'>): Priklad {
  return { id, uroven: u, ...x };
}

const z = (c: number, j = 1) => zkrat(zl(c, j));
const num = (a: Zlomek) => a.c / a.j;
const odpH = (h: Zlomek, des = false): Odpoved => ({ typ: 'hodnota', hodnota: zkrat(h), tex: tc(h, des) });
const odpPredpis = (f: NK): Odpoved => ({ typ: 'predpisNK', druh: f.druh, a: f.a, c: f.c, x: f.x, y: f.y, text: `${f.y} = ${textNK(f.druh, f.a, f.c, f.x, f.des)}`, tex: texZakladNK(f) });

function zamichej<T>(r0: Rng, a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = r0.cislo(0, i);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Volba z možností: správná a další, zamíchané. */
function volba(r0: Rng, spravna: string, dalsi: string[]): { moznosti: string[]; spravne: number } {
  const moznosti = zamichej(r0, [spravna, ...dalsi]);
  return { moznosti, spravne: moznosti.indexOf(spravna) };
}

/** Postup zakončený vybranou možností. */
const sVolbou = (r: ReseniNK, moznost: string): ReseniNK => ({ ...r, zaverTex: `\\text{${moznost}}` });

const K_MALE = [2, 3, 4, 6, -2, -3, -4, -6];
const K_VSE = [2, 3, 4, 6, 8, 12, -2, -3, -4, -6, -8, -12];
const A_KV: Zlomek[] = [z(1), z(2), z(3), z(-1), z(-2), z(-3), z(1, 2), z(-1, 2)];

/** Dělitelé čísla (kladní). */
const delitele = (n: number) => Array.from({ length: Math.abs(n) }, (_, i) => i + 1).filter((d) => Math.abs(n) % d === 0);

/** Náhodná nepřímá úměrnost nebo parabola (s c jen někdy). */
function nahodnaFunkce(r0: Rng, druh: 'neprima' | 'kvadraticka', sC: boolean): NK {
  if (druh === 'neprima') return nk('neprima', r0.vyber(K_VSE));
  const a = r0.vyber(A_KV);
  const c = sC && r0.dalsi() < 0.5 ? r0.cislo(-4, 4) : 0;
  return nk('kvadraticka', a, c);
}

/** x, pro které je hodnota celá a nepříliš velká. */
function dobreX(f: NK, kand: number[], mez = 30): number[] {
  return kand.filter((x) => {
    const h = hodnota(f, z(x));
    return h && h.j === 1 && Math.abs(h.c) <= mez;
  });
}

const ROZSAH: [number, number] = [-6, 6];

// ---------------------------------------------------------------------------
// Úroveň 1: Na začátku

/** Hodnota funkce dosazením. */
function hodnotaUloha(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const druh = r0.dalsi() < 0.5 ? 'neprima' : 'kvadraticka';
    const f = nahodnaFunkce(r0, druh, true);
    const xs = druh === 'neprima' ? delitele(num(f.a)).flatMap((d) => [d, -d]).filter((x) => Math.abs(x) <= 12) : dobreX(f, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
    if (!xs.length) continue;
    const x0 = r0.vyber(xs);
    const r = hodnotaPostup(f, z(x0));
    return priklad(id, u, {
      pokyn: `Vypočítej hodnotu funkce ${$(texNK(f))} pro ${$(`x = ${x0}`)}.`,
      zadaniTex: `${texNK(f)}|${x0}`,
      zobrazeniTex: `y = \\;?`,
      odpoved: odpH(r.hodnota!),
      reseni: [{ reseni: r }],
      napoveda: druh === 'neprima' ? 'Dosaď číslo za x do jmenovatele a vyděl. Záporné číslo dej do závorky: kladné děleno záporným je záporné.' : 'Dosaď číslo za x. Nejdřív umocni, pak násob: (−3)² = 9, ne −9.',
    });
  }
}

/** Hodnota (nebo x) přečtené z grafu hyperboly či paraboly. */
function zGrafu(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const druh = r0.dalsi() < 0.5 ? 'neprima' : 'kvadraticka';
    const f = druh === 'neprima' ? nk('neprima', r0.vyber(K_MALE)) : nk('kvadraticka', r0.vyber([z(1), z(-1), z(2), z(-2), z(1, 2), z(-1, 2)]), r0.cislo(-3, 3));
    const graf = grafNK([f.f], [], { x: ROZSAH, y: ROZSAH });
    const xs = dobreX(f, [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6], 6);
    const ptatX = druh === 'kvadraticka' && r0.dalsi() < 0.45;
    if (ptatX) {
      const kl = xs.filter((x) => x > 0 && num(hodnota(f, z(x))!) !== num(f.c));
      if (!kl.length) continue;
      const x0 = r0.vyber(kl);
      const y0 = hodnota(f, z(x0))!.c;
      const pomocne: [number, number, number, number][] = [[ROZSAH[0], y0, ROZSAH[1], y0], [-x0, y0, -x0, 0], [x0, y0, x0, 0]];
      const kroky: Krok[] = [
        { popis: `Na svislé ose najdi ${$(`y = ${y0}`)} a veď od ní vodorovnou čáru přes celý graf. Parabola je souměrná podle osy ${$('y')}, a tak ji čára protne ve dvou bodech.`, grafFunkce: { ...graf, body: [{ x: -x0, y: y0, barva: 2 }, { x: x0, y: y0, barva: 2 }], pomocne } },
        { popis: `Z obou bodů jdi svisle na osu ${$('x')}: ${$(`x = ${-x0}`)} a ${$(`x = ${x0}`)}. Kontrola dosazením do předpisu ${$(texNK(f))}:`, latex: `\\begin{gathered} ${dosazeni(f, z(-x0))!.tex} \\\\ ${dosazeni(f, z(x0))!.tex} \\end{gathered}` },
      ];
      return priklad(id, u, {
        pokyn: `Na obrázku je graf funkce. Pro která ${$('x')} má funkce hodnotu ${$(`y = ${y0}`)}? Napiš všechna, oddělená čárkou.`,
        zadaniTex: JSON.stringify([texNK(f), 'x', y0]),
        zobrazeniTex: '',
        grafFunkce: graf,
        odpoved: { typ: 'celaSeznam', hodnoty: [-x0, x0] },
        reseni: [{ reseni: { kroky, zadaniTex: '', zaverTex: `x = ${-x0},\\ x = ${x0}` } }],
        napoveda: 'Veď vodorovnou čáru přes celý graf, ne jen k prvnímu bodu. Parabola je souměrná podle osy y, a tak jsou řešení dvě.',
      });
    }
    if (!xs.length) continue;
    const x0 = r0.vyber(xs.filter((x) => druh === 'neprima' || x !== 0));
    if (x0 === undefined) continue;
    const y0 = hodnota(f, z(x0))!.c;
    const kroky: Krok[] = [
      {
        popis: `Na vodorovné ose najdi ${$(`x = ${x0}`)}. Jdi od ní svisle ${y0 >= 0 ? 'nahoru' : 'dolů'} až ke grafu a od bodu grafu vodorovně na svislou osu.${druh === 'neprima' ? ` Pozor, ${x0 > 0 ? 'vpravo' : 'vlevo'} od osy ${$('y')} je jen jedna větev hyperboly.` : ''}`,
        grafFunkce: { ...graf, body: [{ x: x0, y: y0, barva: 2 }], pomocne: [[x0, 0, x0, y0], [x0, y0, 0, y0]] },
      },
      { popis: `Na svislé ose přečteš ${$(`y = ${y0}`)}. Kontrola dosazením do předpisu ${$(texNK(f))}:`, latex: dosazeni(f, z(x0))!.tex },
    ];
    return priklad(id, u, {
      pokyn: `Na obrázku je graf funkce. Jakou hodnotu má funkce pro ${$(`x = ${x0}`)}?`,
      zadaniTex: JSON.stringify([texNK(f), 'y', x0]),
      zobrazeniTex: '',
      grafFunkce: graf,
      odpoved: odpH(z(y0)),
      reseni: [{ reseni: { kroky, zadaniTex: '', zaverTex: `y = ${y0}` } }],
      napoveda: 'Od čísla na ose x jdi svisle ke grafu a pak vodorovně na osu y.',
    });
  }
}

/** Předpisy pro určování druhu funkce. */
function predpisDruhu(r0: Rng): string {
  const k = r0.vyber([2, 3, 4, 5, 6, 8, 12]);
  const zn = r0.vyber(['', '-']);
  const q = r0.cislo(1, 5);
  const t = r0.cislo(0, 11);
  const v: string[] = [
    `y = ${zn}${k}/x`,
    `y = ${k} : x`,
    `y = ${zn}${k}x^2`,
    `y = ${zn}x^2 ${r0.vyber(['+', '-'])} ${q}`,
    `y = x^2/${k}`,
    `y = ${zn}${k}x`,
    `y = x/${k}`,
    `y = ${k}x - ${q}`,
    `y = ${k}/x^2`,
    `y = x^3`,
    `y = ${k}/(2x)`,
    `y = x(x + ${q}) - ${q}x`,
  ];
  return v[t];
}

/** Druh funkce podle předpisu. */
function druhPredpisu(r0: Rng, id: string, u: Uroven): Priklad {
  const s = predpisDruhu(r0);
  const r = druhPredpisuPostup(s);
  return priklad(id, u, {
    pokyn: `Jaká funkce je dána předpisem ${$(r.zadaniTex)}?`,
    zadaniTex: s,
    zobrazeniTex: '',
    odpoved: { typ: 'volba', moznosti: [...MOZNOSTI_DRUHU], spravne: r.spravne },
    reseni: [{ reseni: r }],
    napoveda: 'Podívej se, kde je x. Jen v první mocnině (i v čitateli zlomku): lineární funkce. Ve jmenovateli a předpis jde zapsat jako k/x: nepřímá úměrnost. Na druhou: kvadratická funkce.',
  });
}

interface Situace {
  x: string;
  y: string;
  druh: 0 | 1 | 2;
  proc: string;
}
const DRUHY_ZAV = ['Přímá úměrnost', 'Nepřímá úměrnost', 'Kvadratická funkce'];
const SITUACE: Situace[] = [
  { x: 'rychlost auta', y: 'doba jízdy po stejné trase', druh: 1, proc: 'Dvakrát větší rychlostí dojede auto za poloviční dobu. Součin rychlosti a doby je pořád stejný: je to délka trasy.' },
  { x: 'počet stejně rychlých dělníků', y: 'doba, za kterou udělají stejnou práci', druh: 1, proc: 'Třikrát víc dělníků udělá práci za třetinu doby. Součin počtu dělníků a doby je stálý.' },
  { x: 'délka obdélníku s obsahem 24 cm²', y: 'jeho šířka', druh: 1, proc: 'Součin délky a šířky je pořád 24, a tak šířka je 24 děleno délkou: y = 24/x.' },
  { x: 'počet kamarádů, kteří se dělí o jednu pizzu', y: 'velikost dílu pro každého', druh: 1, proc: 'Dvakrát víc kamarádů dostane dvakrát menší díly. Počet dílů krát velikost dílu je vždy celá pizza.' },
  { x: 'cena jednoho sešitu', y: 'počet sešitů, které koupíš za 200 Kč', druh: 1, proc: 'Za dvakrát dražší sešity koupíš dvakrát méně kusů. Cena krát počet je pořád 200 Kč.' },
  { x: 'délka strany čtverce', y: 'obsah čtverce', druh: 2, proc: 'Obsah je S = a². Dvakrát delší strana dá čtyřikrát větší obsah, ne dvakrát: není to přímá úměrnost.' },
  { x: 'doba volného pádu kamene', y: 'dráha, kterou kámen za tu dobu urazí', druh: 2, proc: 'Dráha volného pádu je s = ½gt², přibližně 5t² (v metrech a sekundách). Za dvakrát delší dobu urazí čtyřikrát delší dráhu.' },
  { x: 'poloměr kruhu', y: 'obsah kruhu', druh: 2, proc: 'Obsah kruhu je S = πr². Poloměr je na druhou: dvakrát větší poloměr dá čtyřikrát větší obsah.' },
  { x: 'délka hrany krychle', y: 'povrch krychle', druh: 2, proc: 'Povrch krychle je S = 6a². Hrana je na druhou, je to kvadratická funkce.' },
  { x: 'počet rohlíků', y: 'cena nákupu', druh: 0, proc: 'Dvakrát víc rohlíků stojí dvakrát víc. Podíl ceny a počtu je pořád cena jednoho rohlíku.' },
  { x: 'délka strany čtverce', y: 'obvod čtverce', druh: 0, proc: 'Obvod je o = 4a. Dvakrát delší strana dá dvakrát delší obvod.' },
  { x: 'doba jízdy stálou rychlostí', y: 'ujetá vzdálenost', druh: 0, proc: 'Za dvakrát delší dobu ujede auto stejnou rychlostí dvakrát delší vzdálenost: s = v · t.' },
];

/** Druh závislosti ze situace. */
function zavislost(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(SITUACE);
  const kroky: Krok[] = [
    { popis: 'Zkus si představit, co se stane, když první veličinu zvětšíš dvakrát. U přímé úměrnosti se druhá zvětší dvakrát, u nepřímé úměrnosti dvakrát zmenší. Když se zvětší čtyřikrát, je druhá veličina úměrná druhé mocnině první: je to kvadratická funkce.' },
    { popis: s.proc },
  ];
  return priklad(id, u, {
    slovni: `První veličina: ${s.x}. Druhá veličina: ${s.y}. Jak závisí druhá veličina na první?`,
    zadaniTex: `${s.x}|${s.y}`,
    zobrazeniTex: '',
    odpoved: { typ: 'volba', moznosti: [...DRUHY_ZAV], spravne: s.druh },
    reseni: [{ reseni: { kroky, zadaniTex: '', zaverTex: `\\text{${DRUHY_ZAV[s.druh]}}` } }],
    napoveda: 'Zvětši první veličinu dvakrát. Co se stane s druhou? Dvakrát větší, dvakrát menší, nebo čtyřikrát větší?',
  });
}

// ---------------------------------------------------------------------------
// Úroveň 2: Na cestě

/** Doplň tabulku podle předpisu. */
function tabulkaUloha(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const druh = r0.dalsi() < 0.5 ? 'neprima' : 'kvadraticka';
    const f = nahodnaFunkce(r0, druh, true);
    const kand = druh === 'neprima' ? delitele(num(f.a)).flatMap((d) => [d, -d]).filter((x) => Math.abs(x) <= 12) : dobreX(f, [-4, -3, -2, -1, 0, 1, 2, 3, 4]);
    if (kand.length < 4) continue;
    const xs = zamichej(r0, kand).slice(0, 4).sort((a, b) => a - b);
    const r = tabulkaPostup(f, xs.map((x) => z(x)));
    return priklad(id, u, {
      pokyn: `Doplň tabulku funkce ${$(texNK(f))}. Chybějící ${$('y')} napiš zleva doprava, oddělená středníkem.`,
      zadaniTex: `${texNK(f)}|${xs.join(',')}`,
      zobrazeniTex: texTabulky('x', 'y', xs.map(String), xs.map(() => '?')),
      odpoved: { typ: 'hodnoty', hodnoty: r.ys.map((v) => textCisla(v!, true)), tex: r.texy.join(';\\ '), obecne: true },
      reseni: [{ reseni: r }],
      napoveda: druh === 'neprima' ? 'Každé x dosaď do předpisu: y = k : x. Kladné děleno záporným je záporné.' : 'Každé x dosaď do předpisu. Nejdřív umocni, pak násob: (−2)² = 4. Opačná x mají stejné y.',
    });
  }
}

/** Funkce pro přiřazování ke grafům (hodnoty pro x = ±1, ±2 celé a do 5). */
const RODINY = ['y = 4/x', 'y = -4/x', 'y = 2/x', 'y = -2/x', 'y = x^2', 'y = -x^2', 'y = x^2 - 2', 'y = 3 - x^2', 'y = x^2 + 1', 'y = 0,5x^2', 'y = 2x', 'y = -x', 'y = x + 1', 'y = 2 - x', 'y = 1/x', 'y = -1/x'];

function trojice(r0: Rng, xs: number[], mez = 5): FunkceP[] | null {
  // aspoň jedna hyperbola nebo parabola, různé druhy grafů častěji
  const vyb = zamichej(r0, RODINY).slice(0, 3).map((s) => prectiFunkci(s));
  const hodnoty = vyb.map((f) => xs.map((x) => hodnotaPresne(f, z(x))));
  if (hodnoty.some((h) => h.some((v) => !v || v.j !== 1 || Math.abs(v.c) > mez))) return null;
  const klic = hodnoty.map((h) => h.map((v) => v!.c).join(','));
  if (new Set(klic).size < 3) return null;
  return vyb;
}

/** Který graf patří k tabulce? */
function priradTabulku(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const xs = zamichej(r0, [-2, -1, 1, 2]).slice(0, 3).sort((a, b) => a - b);
    const fs = trojice(r0, xs);
    if (!fs) continue;
    const sp = r0.cislo(0, 2);
    const ys = xs.map((x) => hodnotaPresne(fs[sp], z(x))!);
    const r = priradTabulkuPostup(xs.map((x) => z(x)), ys, fs, { x: [-5, 5], y: [-5, 5] });
    if (r.spravne !== sp) continue;
    const tab = texTabulky('x', 'y', xs.map(String), ys.map((v) => tc(v)));
    return priklad(id, u, {
      pokyn: 'Který graf patří k tabulce?',
      zadaniTex: `${tab}|${fs.map((f) => f.zadaniTex).join('|')}`,
      zobrazeniTex: tab,
      grafFunkce: grafNK(fs, [], { x: [-5, 5], y: [-5, 5], jmena: ['a', 'b', 'c'] }),
      odpoved: { typ: 'volba', moznosti: ['Graf a', 'Graf b', 'Graf c'], spravne: sp },
      reseni: [{ reseni: r }],
      napoveda: 'Vyznač si body z tabulky do grafu. Správný graf musí procházet všemi body. Graf vyřadíš, když jedním bodem neprochází.',
    });
  }
}

/** Leží bod na grafu? */
function naGrafu(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const druh = r0.dalsi() < 0.5 ? 'neprima' : 'kvadraticka';
    const f = nahodnaFunkce(r0, druh, true);
    const kand = druh === 'neprima' ? delitele(num(f.a)).flatMap((d) => [d, -d]) : dobreX(f, [-4, -3, -2, -1, 1, 2, 3, 4]);
    if (!kand.length) continue;
    const x0 = r0.vyber(kand);
    const y = hodnota(f, z(x0))!.c;
    const lezi = r0.dalsi() < 0.5;
    // typické chyby: opačné znaménko, (−x)² jako −x², k · x místo k : x
    const chybne = druh === 'neprima' ? [-y, num(f.a) * x0] : [-y, x0 < 0 ? num(f.a) * -(x0 * x0) + num(f.c) : y + 1, num(f.a) * 2 * x0 + num(f.c)];
    const y0 = lezi ? y : r0.vyber(chybne.filter((v) => v !== y && Number.isInteger(v)));
    if (y0 === undefined) continue;
    const r = naGrafuPostup(f, z(x0), z(y0));
    return priklad(id, u, {
      pokyn: `Leží bod ${$(`B[${x0};\\ ${y0}]`)} na grafu funkce ${$(texNK(f))}?`,
      zadaniTex: `${texNK(f)}|${x0}|${y0}`,
      zobrazeniTex: '',
      odpoved: { typ: 'anoNe', ano: r.lezi },
      reseni: [{ reseni: r }],
      napoveda: 'Dosaď první souřadnici bodu za x a spočítej y. Bod leží na grafu, když vyjde jeho druhá souřadnice.',
    });
  }
}

/** Vlastnost grafu: kvadranty, otevření a vrchol paraboly, monotonie. */
function vlastnost(r0: Rng, id: string, u: Uroven): Priklad {
  const t = r0.cislo(0, 3);
  if (t === 0) {
    const f = nk('neprima', r0.vyber(K_VSE));
    const moz = ['I. a III. kvadrant', 'II. a IV. kvadrant', 'I. a II. kvadrant'];
    const sp = f.a.c > 0 ? 0 : 1;
    const v = volba(r0, moz[sp], moz.filter((_, i) => i !== sp));
    const r = vlastnostiPostup(f);
    r.kroky = r.kroky.filter((k) => !/^(Definiční|Souměrnost|Průsečíky)/.test(k.popis));
    return priklad(id, u, {
      pokyn: `Ve kterých kvadrantech leží graf funkce ${$(texNK(f))}?`,
      zadaniTex: `${texNK(f)}|kvadranty`,
      zobrazeniTex: '',
      odpoved: { typ: 'volba', ...v },
      reseni: [{ reseni: sVolbou(r, moz[sp]) }],
      napoveda: 'Dosaď kladné x, třeba x = 1. Vyjde kladné, nebo záporné y? I. kvadrant je vpravo nahoře, II. vlevo nahoře, III. vlevo dole, IV. vpravo dole.',
    });
  }
  if (t === 1) {
    const f = nk('neprima', r0.vyber(K_VSE));
    const kl = f.a.c > 0;
    const moz = ['Klesající na každé větvi zvlášť', 'Rostoucí na každé větvi zvlášť', `${kl ? 'Klesající' : 'Rostoucí'} na celém definičním oboru`];
    const sp = kl ? 0 : 1;
    const v = volba(r0, moz[sp], moz.filter((_, i) => i !== sp));
    const r = vlastnostiPostup(f);
    r.kroky = r.kroky.filter((k) => !/^(Definiční|Souměrnost|Průsečíky)/.test(k.popis));
    return priklad(id, u, {
      pokyn: `Co platí pro funkci ${$(texNK(f))}?`,
      zadaniTex: `${texNK(f)}|monotonie`,
      zobrazeniTex: '',
      odpoved: { typ: 'volba', ...v },
      reseni: [{ reseni: sVolbou(r, moz[sp]) }],
      napoveda: 'Spočítej y pro x = 1, 2, 4 a pak pro x = −1 a x = 1. Pozor: hyperbola má dvě větve, mezi nimi funkce není definovaná.',
    });
  }
  const f = nahodnaFunkce(r0, 'kvadraticka', true);
  const c = num(f.c);
  if (t === 2) {
    const V = (cc: number) => `vrchol [0; ${String(cc).replace('-', '−')}]`;
    const sp = `${f.a.c > 0 ? 'Nahoru' : 'Dolů'}, ${V(c)}`;
    const dalsi = [`${f.a.c > 0 ? 'Dolů' : 'Nahoru'}, ${V(c)}`, c !== 0 ? `${f.a.c > 0 ? 'Nahoru' : 'Dolů'}, ${V(-c)}` : `${f.a.c > 0 ? 'Dolů' : 'Nahoru'}, ${V(num(f.a) > 0 ? -1 : 1)}`];
    const v = volba(r0, sp, dalsi);
    const r = vlastnostiPostup(f);
    r.kroky = r.kroky.slice(0, 3);
    return priklad(id, u, {
      pokyn: `Kam je otevřená parabola, která je grafem funkce ${$(texNK(f))}, a kde má vrchol?`,
      zadaniTex: `${texNK(f)}|vrchol`,
      zobrazeniTex: '',
      odpoved: { typ: 'volba', ...v },
      reseni: [{ reseni: sVolbou(r, sp) }],
      napoveda: 'Kladné a (číslo u x²) znamená parabolu otevřenou nahoru, záporné dolů. Vrchol je bod pro x = 0.',
    });
  }
  const nahoru = f.a.c > 0;
  const ptat = r0.vyber(['roste', 'klesá'] as const);
  const moz = ['Pro x ≤ 0', 'Pro x ≥ 0', 'Pro všechna x'];
  const sp = (ptat === 'roste') === nahoru ? 1 : 0;
  const v = volba(r0, moz[sp], moz.filter((_, i) => i !== sp));
  const r = vlastnostiPostup(f);
  r.kroky = r.kroky.filter((k) => /^(Grafem|Kde roste)/.test(k.popis) || k.grafFunkce);
  return priklad(id, u, {
    pokyn: `Kde funkce ${$(texNK(f))} ${ptat}?`,
    zadaniTex: `${texNK(f)}|${ptat}`,
    zobrazeniTex: '',
    odpoved: { typ: 'volba', ...v },
    reseni: [{ reseni: sVolbou(r, moz[sp]) }],
    napoveda: 'Načrtni si parabolu: je otevřená nahoru, nebo dolů? Projdi ji zleva doprava. Do vrcholu jde jedním směrem, od vrcholu opačným.',
  });
}

// ---------------------------------------------------------------------------
// Úroveň 3: Splněno

/** Předpis z bodu (graf s vyznačeným bodem). */
function predpisZBodu(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const t = r0.cislo(0, 2);
    let f: NK;
    let bod: [number, number];
    if (t === 0) {
      f = nk('neprima', r0.vyber(K_MALE));
      const xs = delitele(num(f.a)).flatMap((d) => [d, -d]).filter((x) => Math.abs(x) > 1 || Math.abs(num(f.a)) <= 6);
      const x0 = r0.vyber(xs);
      bod = [x0, num(f.a) / x0];
    } else {
      f = nk('kvadraticka', r0.vyber([z(1), z(2), z(3), z(-1), z(-2), z(-3), z(1, 2), z(-1, 2)]), t === 2 ? r0.vyber([-3, -2, -1, 1, 2, 3]) : 0);
      const xs = dobreX(f, [-3, -2, -1, 1, 2, 3], 6).filter((x) => x !== 0);
      if (!xs.length) continue;
      const x0 = r0.vyber(xs);
      bod = [x0, hodnota(f, z(x0))!.c];
    }
    if (Math.abs(bod[1]) > 6 || Math.abs(bod[0]) > 6) continue;
    const c = num(f.c);
    const r = zBoduPostup(f.druh, [z(bod[0]), z(bod[1])], { c: f.c });
    const body: BodG[] = [{ x: bod[0], y: bod[1], jmeno: 'A', barva: 2 }];
    if (t === 2) body.push({ x: 0, y: c, jmeno: 'V', barva: 2, popisek: 'vpravoDole' });
    const A = `A[${bod[0]};\\ ${bod[1]}]`;
    const text =
      t === 0
        ? `Na obrázku je graf nepřímé úměrnosti, který prochází bodem ${$(A)}. Napiš její předpis.`
        : t === 1
          ? `Na obrázku je parabola s vrcholem v počátku, která prochází bodem ${$(A)}. Je to graf funkce ${$('y = ax^{2}')}. Napiš její předpis.`
          : `Na obrázku je parabola s vrcholem ${$(`V[0;\\ ${c}]`)}, která prochází bodem ${$(A)}. Je to graf funkce ${$('y = ax^{2} + c')}. Napiš její předpis.`;
    return priklad(id, u, {
      pokyn: text,
      zadaniTex: JSON.stringify([f.druh, bod, c]),
      zobrazeniTex: '',
      grafFunkce: grafNK([f.f], body, { x: ROZSAH, y: ROZSAH }),
      odpoved: odpPredpis(f),
      reseni: [{ reseni: r }],
      napoveda: t === 0 ? 'U nepřímé úměrnosti je k = x · y pro každý bod grafu. Předpis pak je y = k/x.' : t === 1 ? 'Dosaď souřadnice bodu do y = ax² a vypočítej a: a = y : x².' : 'Vrchol [0; c] dává c. Pak dosaď bod: a = (y − c) : x².',
    });
  }
}

/** Kandidáti k předpisu: stejný druh s jiným znaménkem nebo číslem a jiný druh. */
function kandidati(r0: Rng, f: NK): string[] {
  const a = num(f.a);
  const c = num(f.c);
  const T = (d: 'neprima' | 'kvadraticka', aa: Zlomek | number, cc = 0) => `y = ${textNK(d, typeof aa === 'number' ? z(aa) : aa, z(cc))}`;
  const s = T(f.druh, f.a, c);
  const stejny = f.druh === 'neprima' ? [T('neprima', -a), T('neprima', a / 2 === Math.round(a / 2) && a / 2 !== 0 ? a / 2 : a * 2)] : [T('kvadraticka', z(-f.a.c, f.a.j), c), c !== 0 ? T('kvadraticka', f.a, -c) : T('kvadraticka', num(f.a) === 1 ? 2 : 1, 0)];
  const jiny =
    f.druh === 'neprima'
      ? [T('kvadraticka', a > 0 ? 1 : -1, 0), `y = ${a > 0 ? '' : '-'}x`]
      : [T('neprima', a > 0 ? 2 : -2), `y = ${a > 0 ? '' : '-'}x${c > 0 ? ` + ${c}` : c < 0 ? ` - ${-c}` : ''}`];
  return [s, r0.vyber(stejny), r0.vyber(jiny)];
}

/** Který předpis patří ke grafu? */
function predpisKGrafu(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const druh = r0.dalsi() < 0.5 ? 'neprima' : 'kvadraticka';
    const f = druh === 'neprima' ? nk('neprima', r0.vyber(K_MALE)) : nk('kvadraticka', r0.vyber([z(1), z(2), z(-1), z(-2), z(1, 2), z(-1, 2)]), r0.cislo(-3, 3));
    const ss = kandidati(r0, f);
    if (new Set(ss).size < 3) continue;
    const fs = zamichej(r0, ss).map((s) => prectiFunkci(s));
    const sp = fs.findIndex((g) => g.zadaniTex === prectiFunkci(ss[0]).zadaniTex);
    const r = predpisKGrafuPostup(fs[sp], fs, ROZSAH, ROZSAH);
    if (r.spravne !== sp) continue;
    const moznosti = fs.map(textPredpisu);
    if (new Set(moznosti).size < 3) continue;
    return priklad(id, u, {
      pokyn: 'Který předpis patří k funkci, jejíž graf je na obrázku?',
      zadaniTex: `${ss.join('|')}`,
      zobrazeniTex: '',
      grafFunkce: grafNK([fs[sp]], [], { x: ROZSAH, y: ROZSAH }),
      odpoved: { typ: 'volba', moznosti, spravne: sp },
      reseni: [{ reseni: r }],
      napoveda: 'Podle tvaru: přímka je lineární funkce, hyperbola nepřímá úměrnost, parabola kvadratická funkce. Pak dosaď bod, který leží přesně v mřížce.',
    });
  }
}

/** Který graf patří k předpisu? */
function grafKPredpisu(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const druh = r0.dalsi() < 0.5 ? 'neprima' : 'kvadraticka';
    const f = druh === 'neprima' ? nk('neprima', r0.vyber([2, 4, -2, -4, 1, -1])) : nk('kvadraticka', r0.vyber([z(1), z(-1), z(1, 2), z(-1, 2), z(2), z(-2)]), r0.cislo(-2, 2));
    const ss = kandidati(r0, f);
    if (new Set(ss).size < 3) continue;
    const fs = zamichej(r0, ss).map((s) => prectiFunkci(s));
    const sp = fs.findIndex((g) => g.zadaniTex === prectiFunkci(ss[0]).zadaniTex);
    const r = grafKPredpisuPostup(f.f, fs, [-5, 5], [-5, 5]);
    if (r.spravne !== sp) continue;
    return priklad(id, u, {
      pokyn: `Který graf patří k funkci ${$(texNK(f))}?`,
      zadaniTex: ss.join('|'),
      zobrazeniTex: '',
      grafFunkce: grafNK(fs, [], { x: [-5, 5], y: [-5, 5], jmena: ['a', 'b', 'c'] }),
      odpoved: { typ: 'volba', moznosti: ['Graf a', 'Graf b', 'Graf c'], spravne: sp },
      reseni: [{ reseni: r }],
      napoveda: 'Z předpisu poznáš tvar grafu: x ve jmenovateli je hyperbola, x² parabola, x v první mocnině přímka. Pak spočítej jeden bod a najdi graf, který jím prochází.',
    });
  }
}

/** Tabulka pro určování druhu: lineární, nepřímá, kvadratická, nebo žádná. */
function tabulkaDruhu(r0: Rng): { xs: number[]; ys: number[] } {
  const t = r0.cislo(0, 3);
  if (t === 1) {
    const k = r0.vyber([6, 12, 24, -12, 8, -6]);
    const kand = delitele(k).flatMap((d) => [d, -d]).filter((x) => Math.abs(x) <= 12);
    const xs = zamichej(r0, kand).slice(0, 4).sort((a, b) => a - b);
    return { xs, ys: xs.map((x) => k / x) };
  }
  if (t === 2) {
    const a = r0.vyber([1, 2, 3, -1, -2]);
    const c = r0.vyber([0, 0, -2, 1, 3]);
    const xs = r0.vyber([[-2, -1, 0, 1, 2], [-1, 0, 1, 2, 3], [0, 1, 2, 3], [-3, -2, 1, 2]]);
    return { xs, ys: xs.map((x) => a * x * x + c) };
  }
  if (t === 0) {
    const k = r0.vyber([2, 3, -2, 4, -3]);
    const q = r0.vyber([0, 1, -2, 3]);
    const xs = r0.vyber([[-2, -1, 0, 1, 2], [1, 2, 3, 4], [-1, 1, 2, 4]]);
    return { xs, ys: xs.map((x) => k * x + q) };
  }
  // žádná: kvadratická nebo nepřímá s jedním pozměněným y
  const xs = [1, 2, 3, 4];
  const ys = r0.dalsi() < 0.5 ? xs.map((x) => x * x) : xs.map((x) => 12 / x);
  ys[r0.cislo(1, 3)] += r0.vyber([1, -1, 2]);
  return { xs, ys };
}

/** Jaké funkci patří tabulka? */
function druhTabulky(r0: Rng, id: string, u: Uroven): Priklad {
  const { xs, ys } = tabulkaDruhu(r0);
  const r = tabulkaDruhPostup(xs.map((x) => z(x)), ys.map((y) => z(y)));
  const tab = texTabulky('x', 'y', xs.map(String), ys.map((y) => tc(z(y))));
  return priklad(id, u, {
    pokyn: 'Jaké funkci patří tabulka?',
    zadaniTex: `${xs.join(',')}|${ys.join(',')}`,
    zobrazeniTex: tab,
    odpoved: { typ: 'volba', moznosti: [...MOZNOSTI_DRUHU], spravne: r.spravne },
    reseni: [{ reseni: sVolbou(r, MOZNOSTI_DRUHU[r.spravne]) }],
    napoveda: 'Lineární funkce: stejné změny x dávají stejné změny y. Nepřímá úměrnost: součin x · y je pořád stejný. Kvadratická y = ax²: podíl y : x² je pořád stejný a opačná x mají stejné y.',
  });
}

/** Pro která x má funkce danou hodnotu? */
function hodnotaXUloha(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const druh = r0.dalsi() < 0.45 ? 'neprima' : 'kvadraticka';
    const f = nahodnaFunkce(r0, druh, true);
    if (druh === 'neprima') {
      const x0 = r0.vyber(delitele(num(f.a)).flatMap((d) => [d, -d]));
      const y0 = num(f.a) / x0;
      const r = hodnotaXPostup(f, z(y0));
      return priklad(id, u, {
        pokyn: `Pro které ${$('x')} má funkce ${$(texNK(f))} hodnotu ${$(String(y0))}?`,
        zadaniTex: `${texNK(f)}|${y0}`,
        zobrazeniTex: `x = \\;?`,
        odpoved: odpH(r.xs[0]),
        reseni: [{ reseni: r }],
        napoveda: 'Dosaď hodnotu za y: y0 = k/x. Vynásob obě strany x a vyděl číslem y0, tedy x = k : y0.',
      });
    }
    const x0 = r0.cislo(1, 4);
    const y0 = hodnota(f, z(x0))!;
    if (y0.j !== 1 || num(y0) === num(f.c)) continue;
    const r = hodnotaXPostup(f, y0);
    return priklad(id, u, {
      pokyn: `Pro která ${$('x')} má funkce ${$(texNK(f))} hodnotu ${$(tc(y0))}? Napiš všechna, oddělená čárkou.`,
      zadaniTex: `${texNK(f)}|${y0.c}`,
      zobrazeniTex: '',
      odpoved: { typ: 'celaSeznam', hodnoty: [-x0, x0] },
      reseni: [{ reseni: { ...r, zaverTex: `x = ${-x0},\\ x = ${x0}` } }],
      napoveda: 'Dosaď hodnotu za y a vypočítej x². Pozor: druhou mocninu má stejnou kladné i záporné číslo, řešení jsou dvě.',
    });
  }
}

/** „3 stejně rychlí dělníci udělají“, „5 stejně rychlých dělníků udělá“. */
const delnici = (n: number) => (n <= 4 ? `${n} stejně rychlí dělníci udělají` : `${n} stejně rychlých dělníků udělá`);

/** Slovní úlohy z reálného života. */
function slovni(r0: Rng, id: string, u: Uroven): Priklad {
  const t = r0.cislo(0, 4);
  if (t === 0) {
    // doba jízdy a rychlost (ČŠI, TALIS: auto má ujet 150 km)
    const s = r0.vyber([120, 150, 180, 240, 300]);
    const f = prectiNK(`t = ${s}/v`, { des: true });
    const vs = [30, 40, 50, 60, 75, 80, 90, 100, 120].filter((v) => (s * 100) % v === 0 && s / v >= 1);
    const v0 = r0.vyber(vs);
    const ptatT = r0.dalsi() < 0.5;
    if (ptatT) {
      const r = hodnotaPostup(f, z(v0));
      const pr: Krok = { popis: `Doba jízdy ${$('t')} (v hodinách) a rychlost ${$('v')} (v km/h) jsou nepřímo úměrné: ${$(`v \\cdot t = ${s}`)}, a tak ${$(texNK(f))}.` };
      return priklad(id, u, {
        slovni: `Auto má ujet ${s} km stálou rychlostí. Doba jízdy ${$('t')} (v hodinách) závisí na rychlosti ${$('v')} (v km/h) podle předpisu ${$(texNK(f))}. Jak dlouho pojede rychlostí ${v0} km/h?`,
        zadaniTex: JSON.stringify(['cas', s, v0]),
        odpoved: odpH(r.hodnota!, true),
        jednotka: 'h',
        reseni: [{ reseni: { ...r, kroky: [pr, ...r.kroky], zaverTex: `t = ${tc(r.hodnota!, true)}` } }],
        napoveda: `Dosaď rychlost do předpisu: t = ${s} : ${v0}. Výsledek je v hodinách, desetinné číslo piš s čárkou.`,
      });
    }
    const t0 = z(s, v0);
    const r = hodnotaXPostup(f, t0);
    return priklad(id, u, {
      slovni: `Auto má ujet ${s} km stálou rychlostí. Doba jízdy ${$('t')} (v hodinách) závisí na rychlosti ${$('v')} (v km/h) podle předpisu ${$(texNK(f))}. Jakou rychlostí musí jet, aby dojelo za ${tc(t0, true).replace('{,}', ',')} h?`,
      zadaniTex: JSON.stringify(['rychlost', s, num(t0)]),
      odpoved: odpH(z(v0)),
      jednotka: 'km/h',
      reseni: [{ reseni: r }],
      napoveda: `Dosaď dobu za t a vyřeš rovnici: ${tc(t0, true).replace('{,}', ',')} = ${s}/v, tedy v = ${s} : ${tc(t0, true).replace('{,}', ',')}.`,
    });
  }
  if (t === 1) {
    // dělníci: n dělníků za d dní (ČŠI, TALIS: 3 dělníci za 6 dní)
    for (;;) {
      const n = r0.cislo(2, 6);
      const d = r0.cislo(2, 12);
      const k = n * d;
      const m = r0.vyber(delitele(k).filter((x) => x !== n && x > 1 && x <= 12));
      if (m === undefined) continue;
      const r1 = zBoduPostup('neprima', [z(n), z(d)], { x: 'n', y: 't', graf: false });
      const r2 = hodnotaPostup(r1.f, z(m));
      return priklad(id, u, {
        slovni: `${delnici(n)} práci za ${d} ${d <= 4 ? 'dny' : 'dní'}. Doba práce ${$('t')} (ve dnech) je nepřímo úměrná počtu dělníků ${$('n')}. Napiš předpis funkce a spočítej, za kolik dní ${m <= 4 ? `udělají stejnou práci ${m} dělníci` : `udělá stejnou práci ${m} dělníků`}.`,
        zadaniTex: JSON.stringify(['delnici', n, d, m]),
        odpoved: odpH(r2.hodnota!, true),
        jednotka: 'dní',
        reseni: [
          { nadpis: 'Předpis', reseni: r1 },
          { nadpis: `Doba pro ${m} ${m <= 4 ? 'dělníky' : 'dělníků'}`, reseni: { ...r2, zaverTex: `t = ${tc(r2.hodnota!, true)}` } },
        ],
        napoveda: `U nepřímé úměrnosti je součin stálý: k = ${n} · ${d}. Pak t = k : n.`,
      });
    }
  }
  if (t === 2) {
    // obsah čtverce: kolikrát se zvětší obsah (Wikipedie: S = a²)
    const a0 = r0.cislo(2, 6);
    const m = r0.cislo(2, 4);
    const f = prectiNK('S = a^2');
    const s1 = hodnota(f, z(a0))!;
    const s2 = hodnota(f, z(a0 * m))!;
    const kroky: Krok[] = [
      { popis: `Obsah čtverce je ${$('S = a^{2}')}: je to kvadratická funkce. Spočítej obsah pro původní stranu ${$(`a = ${a0}`)} cm a pro ${m}krát delší stranu ${$(`a = ${a0 * m}`)} cm:`, latex: `\\begin{gathered} ${dosazeni(f, z(a0))!.tex} \\\\ ${dosazeni(f, z(a0 * m))!.tex} \\end{gathered}` },
      { popis: `Porovnej obsahy dělením. Strana je na druhou, a tak se obsah zvětší ${$(`${m}^{2}`)}krát, ne jen ${m}krát:`, latex: `${s2.c} : ${s1.c} = ${m * m}` },
    ];
    return priklad(id, u, {
      slovni: `Čtverec má stranu ${a0} cm. Kolikrát se zvětší jeho obsah, když stranu zvětšíš ${m}krát?`,
      zadaniTex: JSON.stringify(['ctverec', a0, m]),
      odpoved: odpH(z(m * m)),
      jednotka: 'krát',
      reseni: [{ reseni: { kroky, zadaniTex: 'S = a^{2}', zaverTex: `${s2.c} : ${s1.c} = ${m * m}` } }],
      napoveda: 'Spočítej obsah pro starou i novou stranu (S = a²) a vyděl je. Pozor, není to přímá úměrnost.',
    });
  }
  if (t === 3) {
    // volný pád: s = 5t² (Wikipedie: s = ½gt², g ≐ 10 m/s²)
    const t0 = r0.cislo(1, 6);
    const f = prectiNK('s = 5t^2');
    const h = 5 * t0 * t0;
    const uvod = `Dráhu volně padajícího kamene popisuje přibližně předpis ${$('s = 5t^{2}')} (${$('s')} v metrech, ${$('t')} v sekundách; odpor vzduchu zanedbáváme).`;
    if (r0.dalsi() < 0.5) {
      const r = hodnotaXPostup(f, z(h), { kladne: true });
      return priklad(id, u, {
        slovni: `${uvod} Za kolik sekund dopadne kámen puštěný z výšky ${h} m?`,
        zadaniTex: JSON.stringify(['pad', 't', h]),
        odpoved: odpH(z(t0)),
        jednotka: 's',
        reseni: [{ reseni: r }],
        napoveda: `Dosaď výšku za s: ${h} = 5t². Vyděl pěti a najdi kladné číslo, jehož druhá mocnina vyjde.`,
      });
    }
    const r = hodnotaPostup(f, z(t0));
    return priklad(id, u, {
      slovni: `${uvod} Jakou dráhu kámen urazí za ${t0} s?`,
      zadaniTex: JSON.stringify(['pad', 's', t0]),
      odpoved: odpH(z(h)),
      jednotka: 'm',
      reseni: [{ reseni: r }],
      napoveda: 'Dosaď čas za t. Nejdřív umocni, pak vynásob pěti.',
    });
  }
  // záhon s daným obsahem: šířka y = S/x
  for (;;) {
    const S = r0.vyber([24, 30, 36, 48, 60]);
    const x0 = r0.vyber(delitele(S).filter((d) => d >= 3 && d <= 12 && S / d >= 2));
    const f = prectiNK(`y = ${S}/x`, { des: true });
    const r = hodnotaPostup(f, z(x0));
    const pr: Krok = { popis: `Obsah obdélníku je délka krát šířka: ${$(`x \\cdot y = ${S}`)}. Šířka je nepřímo úměrná délce: ${$(texNK(f))}.` };
    return priklad(id, u, {
      slovni: `Záhon tvaru obdélníku má mít obsah ${S} m². Jak široký musí být, když bude dlouhý ${x0} m?`,
      zadaniTex: JSON.stringify(['zahon', S, x0]),
      odpoved: odpH(r.hodnota!, true),
      jednotka: 'm',
      reseni: [{ reseni: { ...r, kroky: [pr, ...r.kroky] } }],
      napoveda: 'Délka krát šířka je obsah. Šířka je tedy obsah děleno délkou: y = S : x.',
    });
  }
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'hodnota' | 'zGrafu' | 'druhPredpisu' | 'zavislost' | 'tabulka' | 'priradTabulku' | 'naGrafu' | 'vlastnost' | 'predpisZBodu' | 'predpisKGrafu' | 'grafKPredpisu' | 'druhTabulky' | 'hodnotaX' | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { hodnota: hodnotaUloha, zGrafu, druhPredpisu, zavislost },
  2: { tabulka: tabulkaUloha, priradTabulku, naGrafu, vlastnost },
  3: { predpisZBodu, predpisKGrafu, grafKPredpisu, druhTabulky, hodnotaX: hodnotaXUloha, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['hodnota', 0.3], ['zGrafu', 0.25], ['druhPredpisu', 0.25], ['zavislost', 0.2]],
  2: [['tabulka', 0.3], ['priradTabulku', 0.25], ['naGrafu', 0.2], ['vlastnost', 0.25]],
  3: [['predpisZBodu', 0.18], ['predpisKGrafu', 0.16], ['grafKPredpisu', 0.14], ['druhTabulky', 0.16], ['hodnotaX', 0.14], ['slovni', 0.22]],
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
  return TYPY[uroven][typ]!(r0, `nk${uroven}-${typ}-${seed}`, uroven);
}

export type { Odpoved };
