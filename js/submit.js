/* =====================================================================
   submit.js · Aanvraag versturen naar de Vercel-functie (api/aanvraag.js)
   Die stuurt een mail naar Blossombs, met het ontwerp en de offerte-PDF
   als bijlage.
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
    const code = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `BLS-${datum}-${code}`;
  }

  function testModusAan() {
    const t = CONFIG.mail.testModus;
    if (t === 'auto') return ['localhost', '127.0.0.1', ''].includes(location.hostname) || location.protocol === 'file:';
    return t === true;
  }

  /** Alles wat Blossombs nodig heeft, als gewone gegevens (geen HTML). */
  function gegevens(nummer) {
    const S = BF.S, D = P.detail(), c = P.calc();

    const btwKeuze = S.btw;
    S.btw = 'excl';
    const regels = P.regels().map(r => [r[0], platteTekst(r[1]), platteTekst(r[2])]);
    S.btw = btwKeuze;

    const lever = P.leverDatum();

    return {
      soort: 'offerte',
      nummer,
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
      klant: {
        type: S.klant,
        bedrijfsnaam: S.klant === 'bedrijf' ? S.bedrijfsnaam.trim() : '',
        kvk: S.klant === 'bedrijf' ? S.kvk.trim() : '',
        voornaam: S.voornaam.trim(),
        achternaam: S.achternaam.trim(),
        email: S.email.trim(),
        telefoon: S.telefoon.trim()
      },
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

  /** Verstuurt de aanvraag. Geeft { nummer, bevestiging } terug of gooit een fout. */
  BF.verstuur = async () => {
    const S = BF.S;
    // Nieuw nummer bij een nieuwe aanvraag; hetzelfde nummer bij een nieuwe poging
    if (!S.nummer || S.verzonden) {
      S.nummer = maakNummer();
      S.verzonden = null;
    }
    const nummer = S.nummer;
    const data = gegevens(nummer);

    const pdf = await BF.offertePdf({ blob: true, nummer });

    if (testModusAan()) {
      console.info('[Testmodus] Deze aanvraag zou verstuurd worden:', data, { bijlage: BF.files.ontwerp, offertePdf: pdf });
      BF.toast('Testmodus: er is niets verstuurd. Zie de console voor de gegevens.');
      await new Promise(r => setTimeout(r, 700));
      return { nummer, bevestiging: false, test: true };
    }

    const form = new FormData();
    form.append('data', JSON.stringify(data));
    if (BF.files.ontwerp && !data.ontwerp.later) form.append('bestand', BF.files.ontwerp, BF.files.ontwerp.name);
    if (pdf) form.append('offerte', pdf, `offerte-indicatie-${nummer}.pdf`);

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

    return { nummer, bevestiging: Boolean(antwoord.bevestiging) };
  };
})(window.BF);