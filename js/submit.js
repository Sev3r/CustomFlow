/* =====================================================================
   submit.js · Aanvragen versturen naar de Vercel-functie (api/aanvraag.js)
   Twee soorten:
     - offerte: keuzes uit de productpagina, met ontwerp en offerte-PDF
     - custom:  vrije omschrijving, met optionele bijlage
   De functie mailt de aanvraag naar Blossombs.
   ===================================================================== */
(function (BF) {
  const P = BF.price;

  const platteTekst = html => {
    const div = document.createElement('div');
    div.innerHTML = html;
    return div.textContent.trim();
  };

  function maakNummer() {
    const d = new Date();
    const datum = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    const code = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0');
    return `BLS-${datum}-${code}`;
  }

  /** Nieuw nummer bij een nieuwe aanvraag; hetzelfde nummer bij een nieuwe poging */
  function nummer() {
    const S = BF.S;
    if (!S.nummer || S.verzonden) {
      S.nummer = maakNummer();
      S.verzonden = null;
    }
    return S.nummer;
  }

  function testModusAan() {
    const t = CONFIG.mail.testModus;
    if (t === 'auto') return ['localhost', '127.0.0.1', ''].includes(location.hostname) || location.protocol === 'file:';
    return t === true;
  }

  function klant() {
    const S = BF.S;
    return {
      type: S.klant,
      bedrijfsnaam: S.klant === 'bedrijf' ? S.bedrijfsnaam.trim() : '',
      kvk: S.klant === 'bedrijf' ? S.kvk.trim() : '',
      voornaam: S.voornaam.trim(),
      achternaam: S.achternaam.trim(),
      email: S.email.trim(),
      telefoon: S.telefoon.trim()
    };
  }

  /** Offerte: alles wat Blossombs nodig heeft, als gewone gegevens (geen HTML). */
  function offerteGegevens(nr) {
    const S = BF.S, D = P.detail(), c = P.calc();

    const btwKeuze = S.btw;
    S.btw = 'excl';
    const regels = P.regels().map(r => [r[0], platteTekst(r[1]), platteTekst(r[2])]);
    S.btw = btwKeuze;

    const lever = P.leverDatum();

    return {
      soort: 'offerte',
      nummer: nr,
      verstuurdOp: new Date().toISOString(),
      product: D.korteNaam,
      regels,
      totaal: { excl: c.excl, incl: c.incl, perStuk: c.n ? c.excl / c.n : 0 },
      keuzes: {
        onderdeel: P.label.onderdeel(),
        personalisatie: P.personalisatie()?.naam || '',
        thema: P.personalisatie()?.metThema ? (P.thema()?.naam || '') : '',
        zin: P.personalisatie()?.metThema ? S.zin : '',
        aantal: c.n,
        ontwerp: P.label.ontwerp(),
        levering: P.label.lever(),
        leverdatum: lever ? BF.delivery.iso(lever) : '',
        spoed: P.isSpoed()
      },
      klant: klant(),
      adres: {
        buitenland: S.buitenNL,
        tekst: BF.address.tekst()
      },
      ontwerp: {
        keuze: S.ontwerp,
        later: S.ontwerp === 'zelf' ? S.later : false,
        bestand: BF.files.ontwerp ? BF.files.ontwerp.name : '',
        opmerkingen: S.opm.trim()
      },
      website: '' // valstrik voor spam-robots; mensen laten dit leeg
    };
  }

  /** Stuurt het formulier naar de functie. Geeft { bevestiging } terug of gooit een fout. */
  async function post(form) {
    let res;
    try {
      res = await fetch(CONFIG.mail.endpoint, { method: 'POST', body: form });
    } catch (e) {
      throw new Error('verbinding');
    }

    let antwoord = {};
    try {
      antwoord = await res.json();
    } catch (e) {
      // geen geldig antwoord
    }

    if (res.status === 413) throw new Error('te-groot');
    if (!res.ok || !antwoord.ok) throw new Error(antwoord.fout || 'onbekend');
    return { bevestiging: Boolean(antwoord.bevestiging) };
  }

  async function testVersturen(data, bijlagen) {
    console.info('[Testmodus] Deze aanvraag zou verstuurd worden:', data, bijlagen);
    BF.toast('Testmodus: er is niets verstuurd. Zie de console voor de gegevens.');
    await new Promise(r => setTimeout(r, 700));
    return { nummer: data.nummer, bevestiging: false, test: true };
  }

  /** Offerte-aanvraag versturen */
  BF.verstuur = async () => {
    const nr = nummer();
    const data = offerteGegevens(nr);
    const pdf = await BF.offertePdf({ blob: true, nummer: nr });

    if (testModusAan()) return testVersturen(data, { bijlage: BF.files.ontwerp, offertePdf: pdf });

    const form = new FormData();
    form.append('data', JSON.stringify(data));
    if (BF.files.ontwerp && !data.ontwerp.later) form.append('bestand', BF.files.ontwerp, BF.files.ontwerp.name);
    if (pdf) form.append('offerte', pdf, `offerte-indicatie-${nr}.pdf`);

    const res = await post(form);
    return { nummer: nr, bevestiging: res.bevestiging };
  };

  /** Volledig custom aanvraag versturen */
  BF.verstuurCustom = async () => {
    const S = BF.S, nr = nummer();
    const data = {
      soort: 'custom',
      nummer: nr,
      verstuurdOp: new Date().toISOString(),
      klant: klant(),
      wens: S.wens.trim(),
      bestand: BF.files.custom ? BF.files.custom.name : '',
      website: ''
    };

    if (testModusAan()) return testVersturen(data, { bijlage: BF.files.custom });

    const form = new FormData();
    form.append('data', JSON.stringify(data));
    if (BF.files.custom) form.append('bestand', BF.files.custom, BF.files.custom.name);

    const res = await post(form);
    return { nummer: nr, bevestiging: res.bevestiging };
  };

  /** Klantvriendelijke foutmelding bij een mislukte verzending */
  BF.verzendFoutTekst = e => e && e.message === 'te-groot'
    ? 'Je bestand is te groot om mee te sturen. Haal het weg en stuur het later per mail, en probeer het opnieuw.'
    : `Het versturen is niet gelukt. Probeer het over een paar minuten opnieuw, of mail je aanvraag naar ${CONFIG.mail.contactEmail}.`;
})(window.BF);