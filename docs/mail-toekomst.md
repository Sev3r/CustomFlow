# Aanvragen versturen: nu en later

## Wat er nu staat (MVP)

Browser → **Vercel-functie** (`api/aanvraag.js`) → **Resend** → mailbox van Blossombs.
Ontwerpbestand en offerte-PDF gaan als bijlage mee. Er wordt niets opgeslagen.

| Sterk | Beperking |
|---|---|
| Geen database of extra systeem nodig | Bestanden max. ~3,5 MB (Vercel-grens 4,5 MB per verzoek) |
| Gratis tot 3.000 mails per maand (Resend) | Zonder geverifieerd domein alleen mail naar je eigen Resend-adres |
| Mail beantwoorden = direct de klant mailen | Geen archief of status: de mailbox ís de administratie |
| Eén bestand code, makkelijk over te dragen | Eenvoudige spambeveiliging (valstrik-veld), geen limiet per afzender |

## Mogelijke vervolgstappen

Ze zijn los van elkaar te doen. Op volgorde van wat ik verwacht dat het eerst nodig is.

### 1. Eigen domein in Resend (klein, eerst doen)
DNS-regels voor blossombs.com toevoegen. Dan kan de mail naar elk adres, komt hij
van `offerte@blossombs.com`, en belandt hij minder snel in spam. Ook nodig voor een
bevestigingsmail aan de klant (`BEVESTIGING_AAN_KLANT=ja`).

### 2. Juiste persoon per soort aanvraag
Nu: alles naar `MAIL_TO`, custom aanvragen naar `MAIL_TO_CUSTOM`.
Uit te breiden naar regels zoals: "laten ontwerpen" → Creatie, "spoed" → Sales in cc,
buitenland → Logistiek. Dat is een paar regels code in `api/aanvraag.js`.

### 3. Grote ontwerpbestanden
Bestand niet meer door de functie sturen, maar vanuit de browser direct in opslag
zetten (Vercel Blob of Supabase Storage) en in de mail alleen een downloadlink.
Geen grens van 3,5 MB meer. Wel: bestanden periodiek opruimen (AVG).

### 4. Aanvragen bewaren en volgen
Aanvraag ook opslaan in een database, met de mail als melding. Logisch om dan de
**bestaande admin-tool en Supabase** te gebruiken: aanvragen komen daar binnen in
"Sales", met status, drukker en leverdatum. De mail blijft de seintje-functie.

### 5. Akkoord van de klant via een link
Na de definitieve offerte krijgt de klant een mail met "Akkoord geven". Die klik
zet de status op akkoord en stuurt de interne mail naar productie. Vraagt stap 4.

### 6. Koppelen aan bestaande systemen
In plaats van (of naast) mail: automatisch een kaart of deal aanmaken in het
systeem waar Sales al in werkt (CRM, ClickUp, Trello, Teamleader, enz.).
Kan met eigen code of met een tool als Make/Zapier die op de Vercel-functie aanhaakt.

### Alternatieven voor Resend
| Optie | Wanneer |
|---|---|
| Brevo of Postmark | Andere maildienst, zelfde opzet; Brevo is een EU-partij |
| SMTP via eigen mailserver (bijv. Microsoft 365) | Als IT liever alles via de eigen mail laat lopen |
| Formulierdienst (Web3Forms, Formspree) | Zonder eigen functie, maar bijlagen vaak alleen betaald |

## Aandachtspunten privacy (AVG)
- Vermeld in de privacyverklaring welke gegevens de offerte-flow verzamelt en waarom.
- Sluit een verwerkersovereenkomst (DPA) met de maildienst; vraag die op bij de aanbieder.
- Bepaal een bewaartermijn voor aanvragen en bestanden, zeker vanaf stap 3 en 4.