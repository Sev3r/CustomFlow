/* =====================================================================
   pages/bedankt.js · Bevestiging na versturen (offerte of custom)
   ===================================================================== */
(function (BF) {
  const { esc, icon } = BF;

  const isCustom = () => BF.S.verzonden && BF.S.verzonden.soort === 'custom';

  function stappen() {
    const S = BF.S;
    if (isCustom()) {
      return [
        ['Wij bekijken je aanvraag', 'We kijken naar je omschrijving en eventuele bijlage.'],
        ['Wij nemen contact met je op', 'Binnen 2 werkdagen bespreken we de mogelijkheden en de prijs.'],
        ['Je ontvangt een offerte op maat', 'Na jouw akkoord gaan we voor je aan de slag.']
      ];
    }
    const o = BF.price.onderdeel();
    return [
      ['Wij bekijken je aanvraag', 'We kijken naar je keuzes en eventueel aangeleverde bestanden.'],
      ['Je ontvangt de definitieve offerte', 'Binnen 2 werkdagen, per mail.'],
      [S.ontwerp === 'laten' ? 'Je ontvangt een ontwerpvoorstel' : 'Je ontvangt een drukproef', 'Er is altijd nog een correctieronde mogelijk.'],
      ['Na jouw akkoord gaan we aan de slag', `We maken je ${BF.price.detail().korteNaam.toLowerCase()}${o ? ' (' + o.naam.toLowerCase() + ')' : ''} klaar en versturen het.`]
    ];
  }

  function customOverzicht() {
    const S = BF.S;
    const naam = (S.voornaam + ' ' + S.achternaam).trim();
    return `
      <aside class="ov">
        <h2>Je custom aanvraag</h2>
        <div class="blk" style="border:0;margin-top:8px">
          <h4>Wat je aanvraagt</h4>
          <div class="light" style="line-height:1.5">${esc(S.wens).replace(/\n/g, '<br>')}</div>
        </div>
        ${S.customBestandNaam ? `
          <div class="blk">
            <h4>Bijlage</h4>
            <div class="fn"><img src="img/pdf.png.png" width="20" height="20" alt="">${esc(S.customBestandNaam)}</div>
          </div>` : ''}
        <div class="blk">
          <h4>Gegevens</h4>
          ${S.klant === 'bedrijf' && S.bedrijfsnaam ? esc(S.bedrijfsnaam) + '<br>' : ''}${esc(naam)}<br>${esc(S.email)}${S.telefoon ? '<br>' + esc(S.telefoon) : ''}
        </div>
      </aside>`;
  }

  function render() {
    const S = BF.S, v = S.verzonden, cu = isCustom();

    const lead = v.bevestiging
      ? `We hebben je aanvraag goed ontvangen. Je krijgt een bevestiging op <b>${esc(S.email)}</b>.`
      : `We hebben je aanvraag goed ontvangen en nemen binnen 2 werkdagen contact met je op via <b>${esc(S.email)}</b>.`;

    const pad = cu
      ? CONFIG.custom.kruimelpad + ' / Verstuurd'
      : 'Duurzame relatie geschenken / alle custom producten / Custom giftbox medium / Offerte aangevraagd';

    return BF.layout.header() + `
      <div class="wrap">
        ${BF.layout.crumbs(pad, 'producten')}
        <div class="done">
          <div>
            <div class="okdot">${icon.tick(28)}</div>
            <h1 class="h-am" id="klaar-h" tabindex="-1">Bedankt ${esc(S.voornaam)}, je ${cu ? 'aanvraag is verstuurd' : 'offerte is aangevraagd'}!</h1>
            ${v.test ? '<p class="errsum" style="margin-top:18px">Testmodus: deze aanvraag is niet echt verstuurd.</p>' : ''}
            <p class="lead">${lead}</p>
            <p class="lead" style="margin-top:8px">Je aanvraagnummer is <b>${esc(v.nummer)}</b>.</p>
            <h2 class="h-am">Zo gaat het verder</h2>
            ${stappen().map((s, i) => `<div class="step"><span class="n">${i + 1}</span><div><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div></div>`).join('')}
            <div class="btns">
              <button type="button" class="btn pri" data-act="opnieuw">Nieuwe aanvraag starten</button>
              ${cu ? '' : `<button type="button" class="btn sec" data-act="pdf">${icon.download}Aanvraag downloaden</button>`}
            </div>
          </div>
          ${cu ? customOverzicht() : BF.overzicht({ details: true, nummer: v.nummer })}
        </div>
      </div>` + BF.layout.footer();
  }

  function onAction(act) {
    if (act === 'pdf') return BF.offertePdf({ nummer: BF.S.verzonden.nummer });
    if (act === 'opnieuw') {
      BF.resetState();
      BF.go('producten');
    }
  }

  /** Alleen bereikbaar na versturen */
  function toegang() {
    return Boolean(BF.S.verzonden);
  }

  BF.pages = BF.pages || {};
  BF.pages.bedankt = { render, onAction, toegang, focus: 'klaar-h' };
})(window.BF);