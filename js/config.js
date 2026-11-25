/* =====================================================================
   config.js · Instellingen van de offerte-flow
   ---------------------------------------------------------------------
   - Alle prijzen hieronder zijn VOORBEELDPRIJZEN (uit het Figma-prototype).
     Het geldgedeelte wordt aan het eind van het project definitief gemaakt.
   - Bedragen zijn excl. btw. Alles wat je hier aanpast, rekent automatisch mee.
   ===================================================================== */
window.CONFIG = {
  btw: 0.21,

  // Eenmalige kosten per aanvraag
  verzending: 25,        // standaard verzending Nederland
  drukwerkcontrole: 15,  // bij zelf aanleveren, optioneel
  latenOntwerpen: 150,   // Blossombs maakt het ontwerp
  spoed: 120,            // spoedlevering

  // Levertijden in werkdagen (ma-vr, Nederlandse feestdagen tellen niet mee)
  levering: {
    werkdagenStandaard: 15,
    werkdagenSpoed: 8,
    akkoordBinnenWerkdagen: 2 // aanname voor de indicatie onder de leveropties
  },

  // Versturen van de aanvraag (zie api/aanvraag.js en README.md)
  mail: {
    endpoint: '/api/aanvraag',
    maxBestandMB: 3.5, // Vercel accepteert max. 4,5 MB per aanvraag, inclusief offerte-PDF
    // Testmodus: er wordt niets verstuurd, de aanvraag verschijnt in de console.
    // 'auto' = aan op je eigen computer (localhost), uit op Vercel.
    testModus: 'auto',
    contactEmail: 'info@blossombs.com' // getoond als versturen mislukt; pas aan naar het juiste adres
  },

  // Productoverzicht met budgetrekentool (startpagina)
  overzicht: {
    titel: 'Ontdek welke producten je kunt customisen',
    kruimelpad: 'Duurzame relatie geschenken / Alle custom producten',
    // Waar "Terug" heen gaat, bijvoorbeeld de pagina Relatiegeschenken in de webshop.
    // Leeg laten = geen Terug-knop.
    terugUrl: '',
    // De rekentool rekent met de staffel van dit product × de factor van elk product
    prijsBasis: 'medium'
  },

  // Volledig custom aanvragen
  custom: {
    kruimelpad: 'Duurzame relatie geschenken / Alle custom producten / Volledig custom aanvragen',
    maxTekens: 3000, // maximale lengte van de omschrijving
    bestandstypen: '.pdf,.png,.jpg,.jpeg,.svg,.ai,.eps'
  },

  // Aanleverspecificaties (getoond in de pop-up en het uitklapblok)
  aanleverspecificaties: [
    'Drukklare PDF (PDF/X-1a), 1 pagina',
    'Alles in CMYK, profiel Coated FOGRA39',
    '3 mm afloop rondom, alleen snijtekens',
    'Beeld 300 dpi (minimaal 250 dpi)',
    'Tekst minimaal 6 pt, lettertypen naar contouren',
    'Lijnen minimaal 0,25 pt'
  ],

  // Productoverzicht. "detail" verwijst naar een uitgewerkte productpagina hieronder.
  // factor = stukprijs t.o.v. de staffel van de Giftbox medium (voorbeeldprijzen).
  producten: [
    { id: 'w1', naam: 'weggeefcadeautje met', sub: '1 bloemenzaadbommetje', info: 'Headerkaartje met eigen design', img: 'img/p1.jpg.jpg', factor: 0.35, detail: null },
    { id: 'w2', naam: 'weggeefcadeautje met', sub: '2 bloemenzaadbommetjes', info: 'Headerkaartje met eigen design', img: 'img/p2.jpg.jpg', factor: 0.45, detail: null },
    { id: 'w3', naam: 'weggeefcadeautje met', sub: '3 bloemenzaadbommetjes', info: 'Headerkaartje met eigen design', img: 'img/p3.jpg.jpg', factor: 0.55, detail: null },
    { id: 'mini', naam: 'Mini giftbox met', sub: '4 bloemenzaadbommetjes', info: 'Hoesje met eigen design', img: 'img/p4.jpg.jpg', factor: 0.65, detail: null },
    { id: 'egg', naam: 'Eggbox met 6', sub: 'bloemenzaadbommetjes', info: 'Hoesje met eigen design', img: 'img/p5.jpg.jpg', factor: 0.8, detail: null },
    { id: 'small', naam: 'Giftbox small met 7', sub: 'bloemenzaad bommetjes', info: 'Hoesje met eigen design', img: 'img/p6.jpg.jpg', factor: 0.9, detail: null },
    { id: 'medium', naam: 'Medium Giftbox met', sub: '9 bloemenzaadbommetjes', info: 'Smalle of brede hoes, thema of eigen design', img: 'img/p7.jpg.jpg', factor: 1, detail: 'medium' }
  ],

  // Uitgewerkte productpagina's
  details: {
    medium: {
      titel: 'Custom Gift Box Medium met 9 zaadbommetjes',
      korteNaam: 'Giftbox medium met 9 bloemenzaadbommetjes',
      balkNaam: 'Custom Giftbox Medium',
      intro: 'Stel je relatiegeschenk samen en vraag vrijblijvend een offerte aan.',
      kruimelpad: 'Duurzame relatie geschenken / alle custom producten / Custom giftbox medium',

      galerij: [
        { img: 'img/gal1.jpg.jpg', thumb: 'img/th1.jpg.jpg', foto: false },
        { img: 'img/g2.jpg.jpg', thumb: 'img/th2.jpg.jpg', foto: true },
        { img: 'img/g3.jpg.jpg', thumb: 'img/th3.jpg.jpg', foto: true },
        { img: 'img/g4.jpg.jpg', thumb: 'img/th4.jpg.jpg', foto: true },
        { img: 'img/g5.jpg.jpg', thumb: 'img/th5.jpg.jpg', foto: true },
        { img: 'img/g6.jpg.jpg', thumb: 'img/th6.jpg.jpg', foto: true },
        { img: 'img/g7.jpg.jpg', thumb: 'img/th7.jpg.jpg', foto: true }
      ],

      minAantal: 100,
      maxAantal: 10000, // daarboven: volledig custom aanvragen

      // Stukprijs excl. btw per staffel (smalle hoes + Blossombs thema)
      staffels: [
        { vanaf: 150, stuk: 4.95 },
        { vanaf: 250, stuk: 4.50 },
        { vanaf: 500, stuk: 3.95 },
        { vanaf: 1000, stuk: 3.60 },
        { vanaf: 2500, stuk: 3.30 },
        { vanaf: 5000, stuk: 3.10 }
      ],

      // Stap "Welk onderdeel" · opslag per stuk
      onderdelen: [
        { id: 'smal', naam: 'Smalle hoes', img: 'img/smal.png.png', opslag: 0 },
        { id: 'breed', naam: 'Brede hoes', img: 'img/breed.png.png', opslag: 0.35 }
      ],
      customDoos: { naam: 'Custom doos', img: 'img/custom.jpg.jpg' },

      // Stap "Soort personalisatie" · opslag per stuk
      personalisaties: [
        { id: 'thema', naam: 'Blossombs thema', beschrijving: 'Met jouw logo en 1 zin op een thema-ontwerp', img: 'img/thema.png.png', opslag: 0, metThema: true },
        { id: 'eigen', naam: 'Geheel eigen design', beschrijving: 'Maak alles naar wens, in je eigen huisstijl', img: null, opslag: 0.30 } // img null = afbeelding van gekozen onderdeel
      ],
      themas: [
        { id: 'bloemenweide', naam: 'Bloemenweide', img: 'img/thema.png.png' },
        { id: 'bedankt', naam: 'Bedankt', kleur: 'linear-gradient(180deg,#FCF8EF,#DDB85D)' },
        { id: 'feest', naam: 'Feest', kleur: 'linear-gradient(180deg,#FBE9EE,#E88FA7)' },
        { id: 'kerst', naam: 'Kerst', kleur: 'linear-gradient(180deg,#EEF2EA,#697B56)' }
      ],
      zinMax: 48,

      // Downloads. Laat url leeg zolang het bestand er nog niet is:
      // de klant krijgt dan een nette melding in plaats van een kapotte link.
      // Voorbeeld: url: 'downloads/template-smalle-hoes.indd'
      templates: [
        { label: 'Download indesign template smalle hoes', url: '' },
        { label: 'Download indesign template brede hoes', url: '' }
      ],

      hoeWerktHet: [
        'Kies je onderdeel, personalisatie en oplage.',
        'Lever je ontwerp aan of laat het door ons maken.',
        'Je ontvangt een offerte en een drukproef ter goedkeuring.',
        'Na jouw akkoord gaan we drukken en leveren.'
      ]
    }
  }
};