# Varevennen

Statisk indkøbsliste-app (se `README.md`). Intet sendes til en server — lister,
varekort og billeder gemmes kun lokalt på brugerens telefon.

## Ved sessionstart: hent værktøjskassen
Skills er ikke installeret i en frisk container. Hent dem fra `linding-toolkit`,
før du bruger en skill (design-kritik, accessibility-review, osv.):

```bash
if [ ! -d /home/user/linding-toolkit ]; then
  git clone --quiet https://github.com/SteffanLinding/linding-toolkit /home/user/linding-toolkit
fi
bash /home/user/linding-toolkit/setup.sh --only skills
```

## Vigtigt
- Offentligt repo — skriv ikke egne/kunders hemmeligheder, nøgler eller private
  data ind i det.
- Kildedata og -licenser i `README.md` (Open Food Facts, Open Prices, Wikimedia
  Commons/Openverse, zxing, pdf-lib, Archivo) skal krediteres korrekt — tjek
  licensbetingelser før nyt indhold tilføjes.
