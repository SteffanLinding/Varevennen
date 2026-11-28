# Fælles liste mellem to telefoner: opsætning (én gang, gratis)

Appen virker uden dette. Dette trin er kun til den fælles liste.

1. Opret en gratis konto på supabase.com og et nyt projekt (vælg en region i EU, fx Frankfurt). Gratis plan, intet kort.
2. Åbn **SQL Editor -> New query**, indsæt hele filen `supabase.sql`, og tryk **Run**.
3. Åbn **Project Settings -> API** og kopiér **Project URL** og **anon public** nøglen.
4. Skriv dem ind i `sync-config.js` i appen, eller (til en hurtig test) i appen under **Profil -> Del med en anden telefon**.
5. På den første telefon: **Start fælles liste**. Tryk **Send invitation**, og åbn linket på den anden telefon.

Den offentlige (anon) nøgle er ikke hemmelig. Dataene er låst bag husstandens kode (16 tegn), og serveren ser kun et hash af den.
Gratis planen sættes på pause efter en uges uden brug. Appen virker stadig offline, og dataene kommer tilbage, når projektet vækkes i Supabase.
Skal en kode skiftes, så vælg **Forlad** og start en ny.
