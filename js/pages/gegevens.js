/* =====================================================================
   pages/gegevens.js · Offerte aanvragen: gegevens, adres, ontwerp
   Links het overzicht, rechts het formulier, onderin een vaste balk.
   ===================================================================== */
(function (BF) {
  const P = BF.price;
  const { esc, icon } = BF;

  const KVK = /^\d{8}$/;
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* ---------- validatie ---------- */
  const postcodeCompleet = S => BF.address.postcodeGeldig(S.postcode) && /^\d+$/.test(String(S.huisnummer).trim());
  const zelfInvullen = S => S.handmatig || S.adresStatus === 'niet-gevonden';

  const REGELS = {
    bedrijfsnaam: S => S.klant === 'bedrijf' && !S.bedrijfsnaam.trim() ? 'Vul je bedrijfsnaam in' : '',
    kvk: S => S.klant === 'bedrijf' && S.kvk.trim() && !KVK.test(S.kvk.trim()) ? 'KVK nummer heeft 8 cijfers' : '',
    voornaam: S => !S.voornaam.trim() ? 'Vul je voornaam in' : '',
    email: S => !S.email.trim() ? 'Vul je e-mailadres in' : !EMAIL.test(S.email.trim()) ? 'Controleer je e-mailadres' : '',
    postcode: S => S.buitenNL ? '' : !S.postcode.trim() ? 'Vul je postcode in' : !BF.address.postcodeGeldig(S.postcode) ? 'Bijvoorbeeld 1234 AB' : '',
    huisnummer: S => S.buitenNL ? '' : !S.huisnummer.trim() ? 'Vul je huisnummer in' : !/^\d+$/.test(S.huisnummer.trim()) ? 'Alleen cijfers' : '',
    adres: S => !S.buitenNL && !zelfInvullen(S) && postcodeCompleet(S) && S.adresStatus !== 'gevonden' ? 'We zoeken je adres nog op, een moment' : '',
    straat: S => !S.buitenNL && zelfInvullen(S) && postcodeCompleet(S) && !S.straat.trim() ? 'Vul je straatnaam in' : '',
    plaats: S => !S.buitenNL && zelfInvullen(S) && postcodeCompleet(S) && !S.plaats.trim() ? 'Vul je plaats in' : '',
    land: S => S.buitenNL && !S.land.trim() ? 'Vul het land in' : '',
    adresBuitenland: S => S.buitenNL && !S.adresBuitenland.trim() ? 'Vul je volledige adres in' : '',
    bestand: S => S.ontwerp === 'zelf' && !S.later && !BF.files.ontwerp ? 'Voeg een bestand toe, of kies dat je het later stuurt' : '',
    opm: S => S.ontwerp === 'laten' && !S.opm.trim() ? 'Vertel kort wat je wensen zijn voor het ontwerp' : ''
  };

  const geldig = () => Object.keys(REGELS).every(k => !REGELS[k](BF.S));

  function valideer() {
    const fouten = {};
    Object.keys(REGELS).forEach(k => {
      const m = REGELS[k](BF.S);
      if (m) fouten[k] = m;
    });
    BF.S.errors = fouten;
    return !Object.keys(fouten).length;
  }

  /* ---------- velden ---------- */
  function veld(name, label, o = {}) {
    const S = BF.S, fout = S.showErr && S.errors[name];
    const attrs = `name="${name}" id="f-${name}" placeholder="${esc(o.ph || '')}" ${o.type ? `type="${o.type}"` : ''} ${o.im ? `inputmode="${o.im}"` : ''} ${o.ac ? `autocomplete="${o.ac}"` : ''} ${o.max ? `maxlength="${o.max}"` : ''} ${fout ? `aria-invalid="true" aria-describedby="m-${name}"` : ''}`;
    return `
      <label class="fl ${fout ? 'err' : ''}">
        <span>${label}${o.req ? ' <i>*</i>' : ''}</span>
        ${o.area
          ? `<textarea ${attrs} ${o.h ? `style="height:${o.h}px"` : ''}>${esc(S[name])}</textarea>`
          : `<input ${attrs} value="${esc(S[name])}">`}
        ${fout ? `<span class="msg" id="m-${name}">${esc(fout)}</span>` : ''}
      </label>`;
  }

  const clip = '<svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true"><path d="m21.5 11.9-8.6 8.6a5.4 5.4 0 0 1-7.7-7.7l8.6-8.6a3.6 3.6 0 0 1 5.1 5.1l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l8-7.9" stroke="#32312F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const prullenbak = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2.5 4h9M5.5 4V2.5h3V4M3.5 4l.6 7.5h5.8L10.5 4" stroke="#697B56" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- onderdelen van het formulier ---------- */
  function persoon() {
    const S = BF.S;
    return `
      <h2>Gegevens</h2>
      <h3 id="ikben">Ik ben</h3>
      <div class="pills" role="radiogroup" aria-labelledby="ikben">
        ${[['particulier', 'Particulier'], ['bedrijf', 'Bedrijf']].map(o => `
          <label class="pill"><input type="radio" name="klant" value="${o[0]}" ${S.klant === o[0] ? 'checked' : ''}><span class="rd"></span>${o[1]}</label>`).join('')}
      </div>
      ${S.klant === 'bedrijf' ? `
        <h3>Bedrijfsgegevens</h3>
        <div class="frow">
          ${veld('bedrijfsnaam', 'Bedrijfsnaam', { req: true, ph: 'Bedrijfsnaam B.V.', ac: 'organization' })}
          ${veld('kvk', 'KVK nummer', { ph: '12345678', im: 'numeric', max: 8 })}
        </div>` : ''}
      <h3>Naamgegevens</h3>
      <div class="frow">
        ${veld('voornaam', 'Voornaam', { req: true, ph: 'Emma', ac: 'given-name' })}
        ${veld('achternaam', 'Achternaam', { ph: 'de Vries', ac: 'family-name' })}
        ${veld('email', 'E-mailadres', { req: true, ph: 'emma@bedrijf.nl', type: 'email', ac: 'email' })}
        ${veld('telefoon', 'Telefoonnummer', { ph: '+31 6 12345678', type: 'tel', ac: 'tel' })}
      </div>`;
  }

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
        ? `<div class="file">
             <img src="img/pdf.png.png" alt="">
             <span class="nm">${esc(BF.files.ontwerp.name)}</span>
             <button type="button" data-act="bestand-weg" aria-label="Verwijder bestand">${prullenbak}</button>
           </div>`
        : `<label class="drop ${fout ? 'err' : ''}" data-drop="ontwerp">
             <input type="file" name="bestand" accept="${accept}">
             ${clip}Sleep hierin of klik om een ${thema ? 'bestand' : 'pdf'} te uploaden
           </label>
           <p class="hint">Maximaal ${String(CONFIG.mail.maxBestandMB).replace('.', ',')} MB. Groter bestand? Kies hieronder dat je het later stuurt.</p>
           ${fout ? `<div class="msg">${esc(fout)}</div>` : ''}`)}
      <label class="rad"><input type="checkbox" name="later" ${S.later ? 'checked' : ''}><span class="rd"></span>Ik heb nog geen ${wat} en stuur deze later</label>`;
  }

  /* ---------- pagina ---------- */
  function render() {
    const S = BF.S, fouten = Object.values(S.errors).filter(Boolean);

    return BF.layout.header() + `
      <div class="wrap haspad">
        ${BF.layout.crumbs('Duurzame relatie geschenken / alle custom producten / Custom giftbox medium / Offerte aanvragen', 'product')}
        <h1 class="h-am gh1">Offerte aanvragen</h1>
        <div class="gcols rev">
          ${BF.overzicht({ sticky: true, wijzig: true })}
          <form class="form" novalidate>
            ${S.showErr && fouten.length ? `<div class="errsum" role="alert" id="errsum" tabindex="-1">Nog ${fouten.length === 1 ? '1 veld' : fouten.length + ' velden'} om na te kijken: ${fouten.map(esc).join(' · ')}</div>` : ''}
            ${S.verzendFout ? `<div class="errsum" role="alert" id="verzendfout" tabindex="-1">${esc(S.verzendFout)}</div>` : ''}
            ${persoon()}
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
    if (!file) return;
    const max = CONFIG.mail.maxBestandMB * 1024 * 1024;
    if (file.size > max) {
      BF.toast(`Dit bestand is groter dan ${String(CONFIG.mail.maxBestandMB).replace('.', ',')} MB. Kies "later sturen", dan vragen we het per mail op.`);
      return;
    }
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
    if (t.name === 'kvk' || t.name === 'huisnummer') t.value = t.value.replace(/\D/g, '');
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
      S.verzonden = { nummer: res.nummer, datum: new Date().toISOString(), bevestiging: res.bevestiging, test: Boolean(res.test) };
      BF.go('bedankt');
    } catch (e) {
      S.sending = false;
      const contact = CONFIG.mail.contactEmail;
      S.verzendFout = e.message === 'te-groot'
        ? 'Je bestand is te groot om mee te sturen. Kies "later sturen" en probeer het opnieuw.'
        : `Het versturen is niet gelukt. Probeer het over een paar minuten opnieuw, of mail je aanvraag naar ${contact}.`;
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

  /* slepen en neerzetten van een bestand */
  function onDrag(e) {
    const zone = e.target.closest('[data-drop]');
    if (!zone) return;
    if (e.type === 'dragover') {
      e.preventDefault();
      zone.classList.add('over');
    } else if (e.type === 'dragleave') {
      zone.classList.remove('over');
    } else if (e.type === 'drop') {
      e.preventDefault();
      zone.classList.remove('over');
      zetBestand(e.dataTransfer.files[0]);
    }
  }

  function afterRender() {
    const S = BF.S, bar = document.getElementById('bar');
    bar.innerHTML = balk();
    bar.classList.add('show');

    // Na herladen: adres opnieuw opzoeken als postcode en huisnummer al bekend zijn
    if (!S.buitenNL && !zelfInvullen(S) && postcodeCompleet(S) && !['gevonden', 'zoeken'].includes(S.adresStatus)) {
      BF.address.plan();
    }
  }

  /** Mag de klant hier al komen? Zo niet: terug naar de productpagina. */
  function toegang() {
    if (P.allesKlaar()) return true;
    BF.toast('Maak eerst je keuzes op de productpagina.');
    return false;
  }

  BF.pages = BF.pages || {};
  BF.pages.gegevens = { render, onChange, onInput, onFocusout, onAction, afterModal, onDrag, afterRender, toegang };
})(window.BF);