/* =====================================================================
   pages/custom.js · Volledig custom aanvragen
   Links de gegevens, rechts de omschrijving en een optionele bijlage.
   Gaat naar MAIL_TO_CUSTOM (of MAIL_TO als die niet is ingesteld).
   ===================================================================== */
(function (BF) {
  const V = BF.velden;
  const { esc } = BF;

  const REGELS = Object.assign({}, V.persoonRegels, {
    wens: S => !S.wens.trim() ? 'Omschrijf wat je graag zou willen' : ''
  });

  const geldig = () => V.geldig(REGELS);
  const valideer = () => V.valideer(REGELS);

  /* ---------- pagina ---------- */
  function render() {
    const S = BF.S, C = CONFIG.custom;

    return BF.layout.header() + `
      <div class="wrap">
        ${BF.layout.crumbs(C.kruimelpad, 'producten')}
        <h1 class="h-am gh1" id="custom-h" tabindex="-1">Volledig custom aanvragen</h1>
        <div class="gcols">
          <form class="form" novalidate>
            ${V.foutoverzicht()}
            ${V.persoon()}
            <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
          </form>
          <div class="form">
            <h2>Wat wil je geheel custom aanvragen?</h2>
            <p class="para" style="margin:4px 0 22px">Omschrijf wat je graag zou willen; we nemen binnen 2 werkdagen contact met je op.</p>
            <div class="frow one" style="margin-top:0">
              ${V.veld('wens', 'Je aanvraag', { area: true, req: true, h: 190, max: C.maxTekens, ph: 'Bijvoorbeeld: een volledig bedrukte doos, 12.000 stuks, levering in maart.' })}
            </div>
            <h2 style="margin-top:44px">Voorbeelden, bijlage of ontwerpen <em style="font-style:normal;font-weight:400;color:#999;font-size:16px">(optioneel)</em></h2>
            <p class="para">Heb je al ontwerpen, ideeën of plaatjes? Stuur ze mee.</p>
            ${BF.files.custom
              ? V.bestandChip(BF.files.custom.name, 'custom-weg')
              : V.uploadVlak('custombestand', 'custom', C.bestandstypen, 'Sleep hierin of klik om een bestand te uploaden', false, 'Meerdere bestanden of groter? Stuur ze na onze reactie per mail.')}
          </div>
        </div>
      </div>
      <div class="bar static">
        <div class="in">
          <div class="l"><b>Volledig custom aanvragen</b></div>
          <button type="button" class="btn pri ${geldig() ? '' : 'dim'}" data-act="custom-verstuur" ${S.sending ? 'disabled' : ''}>${S.sending ? 'Bezig met versturen…' : 'Aanvragen'}</button>
        </div>
      </div>` + BF.layout.footer();
  }

  /* ---------- gedrag ---------- */
  function zetBestand(file) {
    if (!V.bestandOk(file)) return;
    BF.files.custom = file;
    BF.S.customBestandNaam = file.name;
    BF.render();
    BF.toast('Bestand toegevoegd: ' + file.name);
  }

  function knopBijwerken() {
    const knop = document.querySelector('[data-act="custom-verstuur"]');
    if (knop) knop.classList.toggle('dim', !geldig());
  }

  function onChange(t) {
    if (t.name === 'custombestand') return zetBestand(t.files[0]);
    if (t.type === 'radio') {
      BF.S[t.name] = t.value;
      BF.render();
    }
  }

  function onInput(t) {
    if (t.name === 'website') return;
    V.schoon(t);
    BF.S[t.name] = t.value;
    BF.S.verzendFout = '';
    knopBijwerken();
    BF.save();
  }

  function onFocusout(t) {
    if (BF.isRendering() || !t.isConnected || !t.name || ['radio', 'file', 'checkbox'].includes(t.type)) return;
    if (BF.S.showErr) {
      valideer();
      setTimeout(() => BF.render(), 0);
    }
  }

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
      const res = await BF.verstuurCustom();
      S.sending = false;
      S.verzonden = { soort: 'custom', nummer: res.nummer, datum: new Date().toISOString(), bevestiging: res.bevestiging, test: Boolean(res.test) };
      BF.go('bedankt');
    } catch (e) {
      S.sending = false;
      S.verzendFout = BF.verzendFoutTekst(e);
      BF.render('verzendfout');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function onAction(act) {
    if (act === 'custom-weg') {
      BF.files.custom = null;
      BF.S.customBestandNaam = '';
      BF.render();
      return BF.toast('Bestand verwijderd.');
    }
    if (act === 'custom-verstuur') return verstuur();
  }

  const onDrag = e => V.sleep(e, zetBestand);

  /** Foutmeldingen niet meenemen naar een andere pagina */
  function leave() {
    BF.S.showErr = false;
    BF.S.errors = {};
    BF.S.verzendFout = '';
  }

  BF.pages = BF.pages || {};
  BF.pages.custom = { render, onChange, onInput, onFocusout, onAction, onDrag, leave, focus: 'custom-h' };
})(window.BF);