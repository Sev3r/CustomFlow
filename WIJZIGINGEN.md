# Wijzigingen op Alex-Tak

Dit bestand beschrijft wat Lexxie op de branch `Alex-Tak` heeft gewijzigd ten opzichte van `main`.
Het is bedoeld voor Sjoerd en zijn ChatGPT, zodat zij per onderdeel kunnen kiezen wat ze overnemen.

- Repo: https://github.com/Sev3r/CustomFlow
- Alle verschillen met `main`: https://github.com/Sev3r/CustomFlow/compare/main...Alex-Tak
- Beginpunt van de log: `main` op commit `3e66d36` ("Fase 3", 25 november 2026)

## Zo neem je een wijziging over

Elke wijziging heeft een nummer (W1, W2, enzovoort). Vanaf W2 begint de commit met dat nummer.

1. Kies hieronder een wijziging. Let op "Overnemen" en "Hangt af van".
2. Zoek de bijbehorende commits, bijvoorbeeld voor W2: `git log origin/Alex-Tak --grep="^W2:"`
3. Neem ze over, de oudste eerst: `git cherry-pick <commit>`

Werk je met ChatGPT zonder toegang tot de repo? Geef dan dit bestand mee, plus de diff van de commit.
Die diff krijg je door `.diff` achter de link van de commit op GitHub te zetten.

Bij een conflict in dit logbestand zelf: behoud alle regels van beide versies.

## Overzicht

| Nr. | Datum | Wat | Overnemen |
| --- | --- | --- | --- |
| W1 | 29-12-2026 | Testregel boven aan de pagina | Nee |

## Details

### W1 · Testregel boven aan de pagina

- **Datum:** 29-12-2026
- **Wat:** boven aan elke pagina staat de tekst "Alexandra Scheerman heeftdit gecommit".
- **Waarom:** testen of een commit op `Alex-Tak` online komt via Vercel.
- **Bestanden:** `index.html` (één regel, tussen `</head>` en `<body>`)
- **Commits:** `4c563a5` en `2e8354b`
- **Hangt af van:** niets
- **Instellingen buiten de code:** geen
- **Overnemen:** nee. Deze regel moet weg voordat `Alex-Tak` naar `main` gaat.

<!-- Sjabloon voor een nieuwe wijziging. Zet nieuwe wijzigingen onderaan en vul ook het overzicht aan.

### W? · Korte titel

- **Datum:** dd-mm-jjjj
- **Wat:** wat ziet of merkt de gebruiker, en hoe was het eerst?
- **Waarom:** de reden
- **Bestanden:** `pad/naar/bestand.js` (functie of onderdeel, en wat daarin is gewijzigd)
- **Hangt af van:** niets, of W-nummers die eerst overgenomen moeten worden
- **Instellingen buiten de code:** geen, of bijvoorbeeld de naam van een Vercel-variabele (nooit de waarde)
- **Getest:** hoe, of "nog niet getest"
- **Overnemen:** ja, nee of overleggen, met de reden
-->
