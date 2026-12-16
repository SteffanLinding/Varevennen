# UX-test med ti simulerede brugere, 16. dec. 2026

**Hvad det er:** ti telefoner (hver sin browser-profil, 390 px, touch) styret af et script i headless Chromium. De deler lister og opskrifter gennem en lokal efterligning af serveren. Det er ikke ti rigtige mennesker. Alle tal er målt, men vurderingen af, hvad der er irriterende, er min.

**Ikke testet:** rigtig Supabase, rigtigt kamera, iOS' delingsark, rigtigt mobilnet, rigtige mennesker.

| # | Bruger | Rolle |
|---|---|---|
| 1 | Mette | Starter fælles liste, inviterer |
| 2 | Lars | Joiner, handler offline |
| 3 | Pia | Joiner som nr. 3, retter samtidig, henter kopi ind |
| 4 | Ahmed | Skriver egen opskrift, vil sende den til en ven |
| 5 | Nanna | Anden husstand, retter samme opskrift som Ahmed |
| 6 | Sofie | Glutenallergi, får en tekstliste fra en ven |
| 7 | Karen | Stor tekst |
| 8 | Jonas | Offline, skriver hurtigt varer ind |
| 9 | Tobias | Scanner kendt og ukendt vare |
| 10 | Henrik | Henter en kopi ind for at få en opskrift |

## Fundet, i prioriteret rækkefølge

### Kritisk / data kan gå tabt
1. **Import i en delt husstand rammer alle.** Pia hentede Ahmeds kopi ind. Efter ca. 18 sek. havde Mette 5 retter i stedet for 8, og hun havde fået Ahmeds opskrift. Importen blev en ændring, der blev skubbet ud til de andre telefoner.
2. **Import erstatter alt uden vej tilbage.** Henrik mistede sin egen opskrift. Advarslen siger kun "Erstat alt på denne telefon med kopien?". Der gemmes ingen sikkerhedskopi. Ved "Slut mig til" gemmes en sikkerhedskopi, men appen har ingen knap til at hente den tilbage.
3. **Opskriftens trin flettes forkert.** Ahmed rettede trin 2 og Nanna trin 4, begge offline. Efter 42 sek. havde de to telefoner stadig forskellig rækkefølge. Ahmed: 1-2-3-4 (korrekt). Nanna: 1-3-4-2. De konvergerer ikke, og ingen af dem får besked.

### Høj / flowet ender blindt
4. **Man kan ikke sende én opskrift til en anden husstand.** Opskriftssiden har ingen Del-knap. Eneste vej er "Gem en kopi", som er hele husstandens data (se 1-2).
5. **En tekstliste kan ikke tages imod.** Sofie indsatte Ahmeds liste (fire linjer) i "Tilføj vare". Resultat: én vare med navnet "Hakket svinekød, 500 g 2 x Æg Mælk 1 L Hindbærsyltetøj".
6. **Velkomsten dækker invitationen.** Lars åbnede linket første gang og mødte først de fire velkomstskærme. Joinsiden lå bagved. Det koster 1 tryk, men han kan tro, at linket var forkert.
7. **Opsætningen kræver 57 tegn.** Adresse og nøgle skal skrives ind af den, der starter. Hvis opsætningen ligger i `sync-config.js`, forsvinder det. Teksten henviser i dag til "mappen delt-liste i appens projekt", som ingen i familien kan bruge.

### Mellem / forvirrende
8. **Synk tager op til 12 sek.** Lars' fem flueben nåede Mette efter 11,1 sek. Der er ingen synlig tegn på delt tilstand på Indkøb (ingen "delt med 2", ingen statuslinje). Beskeden "Opdateret fra den anden telefon" siger ikke hvad eller af hvem.
9. **Allergi fjerner varer uden besked.** Gluten fjernede Hvedemel, Pasta og Rasp fra listen. Ingen besked, hverken ved valget eller på Indkøb.
10. **Tilføj vare gætter.** "brød" bliver til "Hotdogbrød" (første forslag). "mælk, æg og brød" tabte mælk og tilføjede Hotdogbrød. Beskeden "æg, nu 1" er svær at forstå, når varen allerede var på listen.
11. **Stor tekst (200 %).** Ugevælgeren knækker ("Uge 51" bryder over tre linjer, datoen klippes) og fanebjælkens tekster klippes. Ved 150 % var der ingen vandret scroll, og sidste vare lå frit.
12. **Knap lige over fanebjælken.** En knap, der delvist ligger bag bjælken, kan sluge trykket (tryk starter på knappen, afsluttes på bjælken). Set med hændelsessporing.

## Det der virkede
- Join: Lars fik Mettes 8 retter og 22 varer med det samme.
- Offline: 5 flueben uden net nåede Mette ved reconnect.
- Tre telefoner, samme vare tilføjet samtidig: alle tre endte ens.
- Ingen JavaScript-fejl hos nogen af de ti.
- Scanner: kendt vare og ukendt vare virker uden kamera (skrevet kode).
- Velkomsten kan springes over med 1 tryk. Serverbelastning ca. 7-10 kald pr. minut pr. åben telefon.

## Forslag til rækkefølge
A. Import: ikke i delt husstand, eller spørg "Erstat for alle?". Gem altid sikkerhedskopi, og vis den med fortryd (1-2).
B. Trin og andre rækkefølge-lister skal være én værdi, hvor den sidste ændring vinder pr. opskrift (3).
C. Del én opskrift som tekst og som fil, og tag imod flerlinjede lister (4-5).
D. Synlig delt-status, hurtigere opdatering og en besked, der siger hvad der kom (8).
E. Besked ved allergi, tydelig besked ved gæt i Tilføj vare, ordentlig stor tekst (9-11).
