# Afspraken voor Claude Code in CustomFlow

- Lexxie werkt op de branch `Alex-Tak`. Commit of push niets naar `main`; die branch is van Sjoerd (Sev3r).
- Vraag Lexxie voor elke push naar GitHub eerst om toestemming, en noem daarbij kort wat er gepusht wordt. Een eerder akkoord geldt niet voor een volgende push.
- Schrijf teksten in correct Nederlands en controleer de spelling.

## Houd WIJZIGINGEN.md bij

Sjoerd en zijn ChatGPT gebruiken `WIJZIGINGEN.md` om te kiezen welke onderdelen ze overnemen.
Werk dat bestand daarom bij elke wijziging in deze repo bij, zonder dat Lexxie erom hoeft te vragen.

1. Geef elke wijziging het volgende W-nummer. Gebruik het sjabloon onderaan `WIJZIGINGEN.md` en vul ook de overzichtstabel aan.
2. Werk je verder aan een wijziging die nog niet naar GitHub is gepusht, pas dan die beschrijving aan. Is ze al gepusht, maak dan een nieuw nummer en noem bij "Hangt af van" het oude.
3. Doe één onderwerp per commit en zet de beschrijving in dezelfde commit. Begin het commitbericht met het nummer, bijvoorbeeld `W2: knoptekst op productpagina aangepast`.
4. Beschrijf alleen wat echt in de code staat. Controleer dat met `git diff` en noem de exacte bestanden en functies.
5. Vul "Getest" eerlijk in. Schrijf "nog niet getest" als dat zo is.
6. Zet er geen wachtwoorden, sleutels of klantgegevens in: deze repo is openbaar.
7. Controleer voor elke commit met `git status` en `git log origin/main..HEAD` of er wijzigingen zijn die nog niet in de log staan, bijvoorbeeld omdat Lexxie ze zelf heeft gemaakt. Vul die alsnog aan.
8. Verwijder geen oude beschrijvingen. Is iets teruggedraaid, zet dat er dan bij.

De testregel uit W1 in `index.html` blijft staan tot Lexxie zegt dat hij weg mag.
