/* =====================================================================
   pages/gegevens.js · Offerte aanvragen: gegevens, adres, ontwerp
   Links het overzicht, rechts het formulier, onderin een vaste balk.
   Gedeelde velden en validatie staan in velden.js.
   ===================================================================== */
(function (BF) {
  const P = BF.price;
  const V = BF.velden;
  const { esc } = BF;

  /* ---------- validatie ---------- */
  const postcodeCompleet = S => BF.address.postcodeGeldig(S.postcode) && /^\d+$/.test(String(S.huisnummer).trim());
  const zelfInvullen = S => S.handmatig || S.adresStatus === 'niet-gevonden';

  const REGELS = Object.assign({}, V.persoonRegels, {
    postcode: S => S.buitenNL ? '' : !S.postcode.trim() ? 'Vul je postcode in' : !BF.address.postcodeGeldig(S.postcode) ? 'Bijvoorbeeld 1234 AB' : '',
    huisnummer: S => S.buitenNL ? '' : !S.huisnummer.trim() ? 'Vul je huisnummer in' : !/^\d+$/.test(S.huisnummer.trim()) ? 'Alleen cijfers' : '',
    adres: S => !S.buitenNL && !zelfInvullen(S) && postcodeCompleet(S) && S.adresStatus !== 'gevonden' ? 'We zoeken je adres nog op, een moment' : '',
    straat: S => !S.buitenNL && zelfInvullen(S) && postcodeCompleet(S) && !S.straat.trim() ? 'Vul je straatnaam in' : '',
    plaats: S => !S.buitenNL && zelfInvullen(S) && postcodeCompleet(S) && !S.plaats.trim() ? 'Vul je plaats in' : '',
    land: S => S.buitenNL && !S.land.trim() ? 'Vul het land in' : '',
    adresBuitenland: S => S.buitenNL && !S.adresBuitenland.trim() ? 'Vul je volledige adres in' : '',
    bestand: S => S.ontwerp === 'zelf' && !S.later && !BF.files.ontwerp ? 'Voeg een bestand toe, of kies dat je het later stuurt' : '',
    opm: S => S.ontwerp === 'laten' && !S.opm.trim() ? 'Vertel kort wat je wensen zijn voor het ontwerp' : ''
  });

  const geldig = () => V.geldig(REGELS);
  const valideer = () => V.valideer(REGELS);
  const veld = V.veld;

  /* ---------- onderdelen van het formulier ---------- */
  function adres() {
    const S = BF.S;

    if (S.buitenNL) {
      return `
        <h3>Afleveradres <button type="button" class="lnk" data-act="binnenNL">Toch in Nederland leveren</button></h3>
        <div class="frow one">
          ${veld('land', 'Land', { req: true, ph: 'België', ac: 'country-name' })}
          ${veld('adresBuitenland', 'Volledig adres', { req: true, area: true, h: 110, ph: 'Straat en huisnummer, postcode en plaats' })}
        </div>
        <p class="hint">De verzendkosten voor het buitenland nemen we mee in je offerte.</p>`;
    }

    let plaatsBlok;
    if (zelfInvullen(S) && postcodeCompleet(S)) {
      plaatsBlok = `
        ${S.adresStatus === 'niet-gevonden' && !S.handmatig ? '<p class="hint">We konden dit adres niet automatisch vinden. Vul straat en plaats zelf in.</p>' : ''}
        <div class="frow">
          ${veld('straat', 'Straatnaam', { req: true, ph: 'Straatnaam', ac: 'address-line1' })}
          ${veld('plaats', 'Plaats', { req: true, ph: 'Plaats', ac: 'address-level2' })}
        </div>`;
    } else if (S.adresStatus === 'zoeken') {
      plaatsBlok = `<div class="plaats"><div><b>Straat en plaatsnaam</b><span class="muted">Adres zoeken…</span></div></div>`;
    } else if (S.adresStatus === 'gevonden') {
      plaatsBlok = `
        <div class="plaats">
          <div><b>Straat en plaatsnaam</b>${esc(BF.address.tekst())}</div>
          <button type="button" class="lnk" data-act="handmatig">Straatnaam en plaatsnaam wijzigen</button>
        </div>`;
    } else {
      plaatsBlok = `<div class="plaats"><div><b>Plaats</b><span class="muted">Kunnen we tonen nadat we de postcode en het huisnummer weten</span></div></div>`;
    }

    return `
      <h3>Aflevergegevens <button type="button" class="lnk" data-act="buiten">Leveren buiten Nederland</button></h3>
      <div class="frow adr">
        ${veld('postcode', 'Postcode', { req: true, ph: '1234 AB', ac: 'postal-code', max: 7 })}
        ${veld('huisnummer', 'Huisnr.', { req: true, ph: '1', im: 'numeric', max: 6 })}
        ${veld('toevoeging', 'Toev.', { ph: 'A', max: 6 })}
      </div>
      ${plaatsBlok}`;
  }

  function ontwerp() {
    const S = BF.S, thema = P.personalisatie()?.metThema;
    const wat = thema ? 'logo' : 'ontwerp';
    const accept = thema ? '.pdf,.eps,.ai,.svg,.png,.jpg,.jpeg' : '.pdf';
    const fout = S.showErr && S.errors.bestand;

    if (S.ontwerp === 'laten') {
      return `<p class="para">Je hebt gekozen om het ontwerp door Blossombs te laten maken. Vertel hieronder wat je wensen zijn; je logo kun je later per mail sturen. We nemen daarna contact met je op.</p>`;
    }

    return `
      <p class="para">${thema
        ? `Voor het thema “${esc(P.thema()?.naam || '')}” hebben we je logo nodig, het liefst als vectorbestand (pdf, eps of ai).`
        : 'Je hebt gekozen zelf een ontwerp aan te leveren. Upload een drukklare pdf volgens de specificaties.'}</p>
      ${S.later ? '' : (BF.files.ontwerp
        ? V.bestandChip(BF.files.ontwerp.name, 'bestand-weg')
        : V.uploadVlak('bestand', 'ontwerp', accept, `Sleep hierin of klik om een ${thema ? 'bestand' : 'pdf'} te uploaden`, fout, 'Groter bestand? Kies hieronder dat je het later stuurt.') +
          (fout ? `<div class="msg">${esc(fout)}</div>` : ''))}
      <label class="rad"><input type="checkbox" name="later" ${S.later ? 'checked' : ''}><span class="rd"></span>Ik heb nog geen ${wat} en stuur deze later</label>`;
  }

  /* ---------- pagina ---------- */
  function render() {
    const S = BF.S;

    return BF.layout.header() + `
      <div class="wrap haspad">
        ${BF.layout.crumbs('Duurzame relatie geschenken / alle custom producten / Custom giftbox medium / Offerte aanvragen', 'product')}
        <h1 class="h-am gh1">Offerte aanvragen</h1>
        <div class="gcols rev">
          ${BF.overzicht({ sticky: true, wijzig: true })}
          <form class="form" novalidate>
            ${V.foutoverzicht()}
            ${V.persoon()}
            ${adres()}
            <div class="hr"></div>
            <h2>Het ontwerp <span class="val">${esc(P.label.ontwerp())}</span>
              <span class="lnks"><button type="button" class="lnk" data-act="specs">Bekijk de specificaties</button></span>
            </h2>
            ${ontwerp()}
            <div class="frow one" style="margin-top:44px">
              ${veld('opm', S.ontwerp === 'laten' ? 'Jouw wensen voor het ontwerp' : 'Aanvullende opmerkingen <em style="font-style:normal;color:#999">(optioneel)</em>', { area: true, req: S.ontwerp === 'laten', ph: S.ontwerp === 'laten' ? 'Bijvoorbeeld: tekst, kleuren, stijl, waar het logo moet staan…' : 'Overige wensen, deadline, speciale verzoeken…' })}
            </div>
            <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
          </form>
        </div>
      </div>` + BF.layout.footer();
  }

  function balk() {
    const S = BF.S, c = P.calc();
    return `
      <div class="in">
        <div class="l"><b>Offerte aanvragen</b><div class="chips">${esc(P.detail().balkNaam)} · ${esc(P.STAPPEN.map(k => P.label[k]()).filter(Boolean).join('  ·  '))}</div></div>
        <span class="amt">${BF.eur(c.excl)} excl. btw</span>
        <button type="button" class="btn pri ${geldig() ? '' : 'dim'}" data-act="verstuur" ${S.sending ? 'disabled' : ''}>${S.sending ? 'Bezig met versturen…' : 'Offerte aanvragen'}</button>
      </div>`;
  }

  /* ---------- gedrag ---------- */
  function zetBestand(file) {
    if (!V.bestandOk(file)) return;
    BF.files.ontwerp = file;
    BF.S.bestandNaam = file.name;
    delete BF.S.errors.bestand;
    BF.render();
    BF.toast('Bestand toegevoegd: ' + file.name);
  }

  function onChange(t) {
    const S = BF.S;
    if (t.name === 'bestand') return zetBestand(t.files[0]);
    if (t.name === 'website') return;
    if (t.type === 'checkbox') {
      S[t.name] = t.checked;
      return BF.render();
    }
    if (t.type === 'radio') {
      S[t.name] = t.value;
      return BF.render();
    }
  }

  function onInput(t) {
    const S = BF.S;
    if (t.name === 'website') return;
    V.schoon(t);
    S[t.name] = t.value;
    S.verzendFout = '';

    if (t.name === 'postcode' || t.name === 'huisnummer') {
      if (!S.handmatig) {
        S.straat = '';
        S.plaats = '';
      }
      BF.address.plan();
    }

    document.getElementById('bar').innerHTML = balk();
    BF.save();
  }

  function onFocusout(t) {
    if (BF.isRendering() || !t.isConnected || !t.name || ['radio', 'file', 'checkbox'].includes(t.type)) return;
    if (BF.S.showErr) {
      valideer();
      setTimeout(() => BF.render(), 0);
    }
  }

  const MODALS = {
    specs: () => `
      <h2>Aanleverspecificaties</h2>
      <ul>${CONFIG.aanleverspecificaties.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <div class="acts"><button type="button" class="btn pri" data-close>Sluiten</button></div>`,
    buiten: () => `
      <h2>Leveren buiten Nederland</h2>
      <p>We leveren ook in België, Duitsland en andere landen. Vul hierna je volledige adres in; de verzendkosten voor het buitenland nemen we mee in je offerte.</p>
      <div class="acts">
        <button type="button" class="btn sec" data-close>Annuleren</button>
        <button type="button" class="btn pri" data-close data-act-after="buiten">Ik lever buiten Nederland</button>
      </div>`
  };

  async function verstuur() {
    const S = BF.S;
    if (S.sending) return;

    if (!valideer()) {
      S.showErr = true;
      BF.render('errsum');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    S.sending = true;
    S.verzendFout = '';
    BF.render();

    try {
      const res = await BF.verstuur();
      S.sending = false;
      S.verzonden = { soort: 'offerte', nummer: res.nummer, datum: new Date().toISOString(), bevestiging: res.bevestiging, test: Boolean(res.test) };
      BF.go('bedankt');
    } catch (e) {
      S.sending = false;
      S.verzendFout = BF.verzendFoutTekst(e);
      BF.render('verzendfout');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function onAction(act) {
    const S = BF.S;
    if (MODALS[act]) return BF.openModal(MODALS[act]());

    if (act === 'handmatig') {
      S.handmatig = true;
      return BF.render('f-straat');
    }
    if (act === 'binnenNL') {
      S.buitenNL = false;
      return BF.render('f-postcode');
    }
    if (act === 'bestand-weg') {
      BF.files.ontwerp = null;
      S.bestandNaam = '';
      BF.render();
      return BF.toast('Bestand verwijderd.');
    }
    if (act === 'verstuur') return verstuur();
  }

  function afterModal(act) {
    if (act === 'buiten') {
      BF.S.buitenNL = true;
      BF.render('f-land');
    }
  }

  const onDrag = e => V.sleep(e, zetBestand);

  function afterRender() {
    const S = BF.S, bar = document.getElementById('bar');
    bar.innerHTML = balk();
    bar.classList.add('show');

    // Na herladen: adres opnieuw opzoeken als postcode en huisnummer al bekend zijn
    if (!S.buitenNL && !zelfInvullen(S) && postcodeCompleet(S) && !['gevonden', 'zoeken'].includes(S.adresStatus)) {
      BF.address.plan();
    }
  }

  /** Foutmeldingen niet meenemen naar een andere pagina */
  function leave() {
    BF.S.showErr = false;
    BF.S.errors = {};
    BF.S.verzendFout = '';
  }

  /** Mag de klant hier al komen? Zo niet: terug naar de productpagina. */
  function toegang() {
    if (P.allesKlaar()) return true;
    BF.toast('Maak eerst je keuzes op de productpagina.');
    return false;
  }

  BF.pages = BF.pages || {};
  BF.pages.gegevens = { render, onChange, onInput, onFocusout, onAction, afterModal, onDrag, afterRender, leave, toegang };
})(window.BF);