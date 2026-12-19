// "Nyt i appen": vises én gang, når appen er blevet opdateret. Nyeste først. Ny post = nyt id.
// Skriv for den, der bruger appen, ikke for udvikleren. Højst 3-4 punkter pr. post.
window.NYT = [
  { id: '2026-12-19n', dato: '19. dec.', titel: 'Fryserlager',
    punkter: [
      { h: 'Frosne portioner huskes', p: 'Under Retter finder I nu Fryseren. Her ligger de portioner, I har frosset ned, med dato og hvor længe de holder. Vælg en dag, så minder appen jer om at tage dem op, også i en senere uge, og I kan få påmindelsen i kalenderen.' }
    ] },
  { id: '2026-12-19m', dato: '19. dec.', titel: 'Påmindelse om fryseren',
    punkter: [
      { h: 'Tag mad op i tide', p: 'Har I frosset portioner ned, kan I vælge den dag, I vil spise dem. Så minder appen jer om at tage dem op af fryseren dagen før.' }
    ] },
  { id: '2026-12-19l', dato: '19. dec.', titel: 'Frys en del ned',
    punkter: [
      { h: 'I fryseren', p: 'Når I laver mad til flere dage, kan I vælge, hvor mange dages mad der skal i fryseren. Appen skriver, hvor mange portioner det er, og hvor længe de holder.' }
    ] },
  { id: '2026-12-19g', dato: '19. dec.', titel: 'Mad til flere dage',
    punkter: [
      { h: 'Vælg antal dage på en ret', p: 'Under Personer kan I nu vælge 1 til 5 dage. Mængderne i opskriften og indkøbslisten viser, hvor meget I skal bruge (gram, dåser eller stk), og tæller pakkerne op, og appen viser, hvor længe maden holder.' }
    ] },
  { id: '2026-12-19e', dato: '19. dec.', titel: 'Hurtigere første åbning',
    punkter: [
      { h: 'Hurtigere på dårligt net', p: 'Appen viser nu en pladsholder med det samme og henter skrifttypen til sidst, så den kan bruges tidligere, når nettet er langsomt. Næste gang åbner den med det samme.' }
    ] },
  { id: '2026-12-19d', dato: '19. dec.', titel: 'Scan en ny vare ind',
    punkter: [
      { h: 'Ny vare fra scanneren', p: 'Scanner I en vare, appen ikke kender, men Open Food Facts gør, kan I trykke Tilføj som ny vare. Den kommer på listen med stregkoden gemt som prio 1.' }
    ] },
  { id: '2026-12-19c', dato: '19. dec.', titel: 'Hvem, hvad og hvor',
    punkter: [
      { h: 'Om appen', p: 'Under Profil står nu, at appen er gratis, hvem der har lavet den, hvor data ligger og hvor priserne kommer fra. Her kan I også slette alle data.', href: '#/profil?vis=p-om' },
      { h: 'Priser, der ikke lover for meget', p: 'Totalen er mærket "typiske priser, kan afvige".' },
      { h: 'Allergi og friskhed', p: 'Indkøb minder om at tjekke pakken, når et allergifilter er slået til. Friskhedsrådene siger, at de er tommelfingerregler.' },
      { h: 'Stor skrift', p: 'Dagsplanen og prisen passer nu på skærmen, også når teksten er sat meget stor.' }
    ] },
  { id: '2026-12-19b', dato: '19. dec.', titel: 'Ny uge og klarere ord',
    punkter: [
      { h: 'Ny uge', p: 'Når ugen skifter, kan I tage sidste uges retter med ét tryk. Tidligere uger er mærket, så I ved, at de er gamle.' },
      { h: 'Ord, der giver mening', p: 'Prio forklares i velkomsten, "fundet" hedder nu "i kurven", og "Er den frisk?" hedder "Er varen frisk?".' },
      { h: 'Stryg i stedet for swipe', p: 'Vi har skiftet engelske ord ud og rettet stavefejl i friskhedsrådene.' }
    ] },
  { id: '2026-12-19a', dato: '19. dec.', titel: 'Tom start og tydeligere liste',
    punkter: [
      { h: 'Start på en ren side', p: 'Nye brugere starter uden forvalgte retter. Efter velkomsten lander man på Retter, så man selv vælger.' },
      { h: 'Klaret ser klaret ud', p: 'En vare, der er i kurven, bliver overstreget og får et grønt flueben.' },
      { h: 'Varerne først', p: 'Butik, Faste lister og Er den frisk? ligger nu foldet sammen under statuskortet, og Retter viser første ret højere oppe.' },
      { h: 'Flere rettelser', p: 'Ødelagte kopier afvises, to åbne faner overskriver ikke hinanden, og komma-tal som "1,5 l mælk" bliver ikke til 5 stk.' }
    ] },
  { id: '2026-12-16a', dato: '16. dec.', titel: 'Tryg deling og bedre indtastning',
    punkter: [
      { h: 'Sikker kopi', p: 'Hent opskrifter ind fra en kopi uden at miste noget. Der gemmes altid en sikkerhedskopi, som I kan hente tilbage under Profil.', href: '#/profil?vis=p-data' },
      { h: 'Send en opskrift', p: 'Tryk Send opskriften nederst på en opskrift. Modtageren indsætter teksten under Skriv jeres egen.' },
      { h: 'Fælles liste', p: 'Opskriftens trin flettes rigtigt, listen opdaterer hurtigere, og Indkøb viser, om I er forbundet.' },
      { h: 'Indsæt en liste', p: 'Indsæt en hel liste fra en besked i Tilføj vare, så bliver hver linje til en vare. Appen siger, når den gætter.' }
    ] },
  { id: '2026-12-15a', dato: '15. dec.', titel: 'En lille afslutning og en roligere Profil',
    punkter: [
      { h: 'Så er I færdige', p: 'Når alt på listen er fundet, får I en besked med, hvad der blev fundet og ca. hvad det kostede. Herfra kan I planlægge næste uge.', href: '#/indkob' },
      { h: 'Roligere Profil', p: 'Kun Allergier ligger åbne. Resten er foldet sammen og åbner med ét tryk.', href: '#/profil' },
      { h: 'Man kan se, at noget sker', p: 'Opslag af stregkoder, kameraet og Synkronisér nu viser en lille spinner, og billeder får en rolig plads, til de er hentet.' },
      { h: 'Større knapper', p: 'Alt, der trykkes på, er nu mindst 44 px højt, også i Retter og overblikket.' }
    ] },
  { id: '2026-11-28a', dato: '28. nov.', titel: 'Fælles liste og roligere Indkøb',
    punkter: [
      { h: 'Fælles liste', p: 'Del listen, varekort og opskrifter med en anden telefon. Start under Profil, og send en invitation. Kræver en gratis server, der sættes op én gang.', href: '#/profil' },
      { h: 'Roligere Indkøb', p: 'Fundet og pris står øverst på samme linje, og første vare kommer tættere på toppen.' },
      { h: 'Varekort', p: 'Pakken og prio 1 står øverst. Kan undværes og note ligger nedenunder.' }
    ] },
  { id: '2026-11-22c', dato: '22. nov.', titel: 'Bedre stregkodelæser',
    punkter: [
      { h: 'Læser flere koder', p: 'Scanneren er gjort hurtigere og bedre til at læse små, mørke, uskarpe og skæve stregkoder, uanset hvor i billedet de står.' },
      { h: 'Billede af stregkoden', p: 'Kan kameraet ikke læse den live, så tag et billede af koden i stedet. Der er også en lommelygte-knap, hvis telefonen har en.', href: '#/scan' },
      { h: 'Ukendte varer', p: 'Kender appen ikke varen, slår den den op og lader jer gemme den som prio 1, 2 eller 3 på det rigtige varekort.' }
    ] },
  { id: '2026-11-22b', dato: '22. nov.', titel: 'Færdigretter og nyheder',
    punkter: [
      { h: 'Færdigretter', p: 'Pizza, lasagne, suppe, sushi og mere fra køledisken. Find dem i Kogebogen.', href: '#/retter?emne=F%C3%A6rdigretter' },
      { h: 'Vælg en ret for mig', p: 'Appen foreslår en ret eller hele ugen ud fra jeres allergier og årstiden.', href: '#/vaelg-ret' },
      { h: 'Tag kødet op', p: 'Få en påmindelse om at tage kødet op af fryseren, dagen før eller samme dag.' },
      { h: 'Er den frisk?', p: 'Se, hvordan du vælger gode kartofler, frugt og grønt. Står på varekortet.' }
    ] }
];
