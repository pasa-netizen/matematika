# Reklamy od Seznamu (Sklik): podmínky a stav

Weby nezapojuje přímo Sklik (ten je pro inzerenty), ale služba **Seznam Partner**. Reklamy ze Skliku se přes ni zobrazují.

Zdroje, ověřeno 23. 12. 2026:

- [Pravidla pro partnerské weby](https://partner.seznam.cz/napoveda/pravidla-pro-partnerske-weby/) (účinná od 1. 10. 2026)
- [Smluvní podmínky Seznam Partner](https://partner.seznam.cz/napoveda/seznam-partner-program/podminky/) (platné od 1. 11. 2026)
- [FAQ: proč weby zamítáme](https://partner.seznam.cz/napoveda/seznam-partner-program/faq-seznam-partner/)
- [CMP](https://partner.seznam.cz/napoveda/dalsi-sluzby/cmp/), [ads.txt](https://partner.seznam.cz/napoveda/seznam-partner-program/soubor-ads-txt/), [nasazení reklamy](https://partner.seznam.cz/napoveda/seznam-partner-program/postup-nasazeni-reklamy/)
- [§ 435 občanského zákoníku](https://www.zakonyprolidi.cz/cs/2012-89), [§ 7 zákona č. 110/2019 Sb.](https://www.zakonyprolidi.cz/cs/2019-110)
- [Omezení GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## Stav podmínek

| Podmínka | Stav |
|---|---|
| Údaje o provozovateli na webu | jméno a e-mail doplněny; po založení živnosti (leden 2027) **doplnit** IČO, místo podnikání a zápis v `src/data/provozovatel.ts` |
| Funkční okno pro souhlasy (CMP), nejlépe podle TCF 2.2 | **doplnit** kód v `src/data/reklama.ts`; web je na něj připravený |
| Možnost souhlas změnit nebo odvolat | připraveno: odkaz v patičce a na stránce Soukromí se ukáže po vložení CMP |
| Viditelné upozornění, pokud obsah vytvořila převážně AI | patička každé stránky a O webu uvádějí, že obsah vznikl s pomocí AI a zkontroloval ho učitel; slovo „převážně“ tam není, kdyby ho Seznam chtěl, doplň ho |
| HTTPS a přesměrování všech variant (http, www, bez www) | http funguje; varianta s www na adrese `github.io` ne, vyřeší ji **vlastní doména** |
| `ads.txt` v kořeni domény (doporučeno, ne povinné) | soubor je v `public/ads.txt`; platit začne až na **vlastní doméně** |
| Čeština, zobrazení na mobilu, smysluplný obsah, web není ve výstavbě | splněno |
| Ověřený účet v Klientské zóně (fakturační údaje, bankovní účet) | **vyřídit** v účtu Seznamu |

IČO není podmínka. Nepodnikající zletilá osoba uvádí jméno, kontaktní adresu a e-mail. Jestli příjem z reklam vyžaduje živnost, je otázka pro účetní nebo živnostenský úřad.

## Postup

1. **Údaje o provozovateli:** po založení živnosti doplň v `src/data/provozovatel.ts` IČO, místo podnikání a zápis.
2. **Vlastní doména `matikuj.cz`:** nastav ji v GitHubu (Settings → Pages) a znovu spusť workflow „Nasazení na GitHub Pages“; adresu si převezme sám. Potom nastav DNS a po vydání certifikátu zapni Enforce HTTPS. Nakonec ověř, že na `https://matikuj.cz/ads.txt` je vidět obsah souboru.
3. **Hosting:** GitHub Pages nesmí sloužit jako bezplatný hosting pro podnikání. Reklamy výslovně nezakazuje, ale výslovně ani nepovoluje. Před spuštěním reklam se zeptej podpory GitHubu, nebo web přesuň k jinému hostingu.
4. **CMP:** vlastní CMP Seznam ukončil 31. 12. 2025 a partnerům nabízí consentmanager se zvýhodněnou cenou (odkaz na stránce CMP výše). V CMP nastav odkaz na stránku Soukromí a povol aspoň vendory 16, 32, 50, 76, 91, 621 a 755. Vygenerovaný kód vlož do `cmpKod` v `src/data/reklama.ts`. Odkaz „Nastavení souhlasů“ počítá s consentmanagerem; u jiného poskytovatele uprav `?cmpscreen` v `Base.astro` a `soukromi.astro`.
5. **Žádost:** na partner.seznam.cz přidej web a u něj **vypni inzerci nevhodnou pro děti**. Posouzení trvá v pracovní dny do 24 hodin.
6. **Reklamní zóny:** po schválení vygeneruj kódy a vlož je do webu. Teprve tehdy je známé číslo zóny a rozměry.

## Pozor: web je pro děti

- Souhlas se zpracováním údajů může dítě v Česku dát samo až od 15 let. Většina žáků 2. stupně je mladší, takže jejich kliknutí na „Souhlasím“ nemusí být platné. Za platnost souhlasů odpovídá podle smluvních podmínek provozovatel webu.
- Stránka Soukromí na to upozorňuje, ale tím se problém neřeší celý. Před spuštěním se zeptej Seznamu (seznam.partner@firma.seznam.cz), jak u dětského webu vydávat reklamu bez personalizace, a nech si nastavení potvrdit právníkem.

## Pravidla pro umístění reklam

- Reklama nesmí převažovat nad obsahem, vypadat jako obsah nebo navigace ani být něčím zakrytá. Pozor na naši přilepenou hlavičku.
- Nedávej ji těsně k tlačítkům kalkulaček a procvičování, žák by na ni klikal omylem.
- Na vlastní reklamy nikdy neklikej a nikoho k tomu nevybízej.
- Kód reklam ani styly uvnitř reklamní plochy neupravuj. Pro mobil a počítač založ samostatné zóny.
- Reklama v iframu má označení od Seznamu, u výdeje JSON ji musíš označit sám/sama.
