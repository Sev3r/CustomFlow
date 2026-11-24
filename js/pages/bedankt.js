/* =====================================================================
   pages/bedankt.js · Bevestiging na versturen
   ===================================================================== */
(function (BF) {
  const { esc, icon } = BF;

  function stappen() {
    const S = BF.S, o = BF.price.onderdeel();
    return [
      ['Wij bekijken je aanvraag', 'We kijken naar je keuzes en eventueel aangeleverde bestanden.'],
      ['Je ontvangt de definitieve offerte', 'Binnen 2 werkdagen, per mail.'],
      [S.ontwerp === 'laten' ? 'Je ontvangt een ontwerpvoorstel' : 'Je ontvangt een drukproef', 'Er is altijd nog een correctieronde mogelijk.'],
      ['Na jouw akkoord gaan we aan de slag', `We maken je ${BF.price.detail().korteNaam.toLowerCase()}${o ? ' (' + o.naam.toLowerCase() + ')' : ''} klaar en versturen het.`]
    ];
  }

  function render() {
    const S = BF.S, v = S.verzonden;

    const lead = v.bevestiging
      ? `We hebben je aanvraag goed ontvangen. Je krijgt een bevestiging op <b>${esc(S.email)}</b>.`
      : `We hebben je aanvraag goed ontvangen en nemen binnen 2 werkdagen contact met je op via <b>${esc(S.email)}</b>.`;

    return BF.layout.header() + `
      <div class="wrap">
        ${BF.layout.crumbs('Duurzame relatie geschenken / alle custom producten / Custom giftbox medium / Offerte aangevraagd', 'product')}
        <div class="done">
          <div>
            <div class="okdot">${icon.tick(28)}</div>
            <h1 class="h-am" id="klaar-h" tabindex="-1">Bedankt ${esc(S.voornaam)}, je offerte is aangevraagd!</h1>
            ${v.test ? '<p class="errsum" style="margin-top:18px">Testmodus: deze aanvraag is niet echt verstuurd.</p>' : ''}
            <p class="lead">${lead}</p>
            <p class="lead" style="margin-top:8px">Je aanvraagnummer is <b>${esc(v.nummer)}</b>.</p>
            <h2 class="h-am">Zo gaat het verder</h2>
            ${stappen().map((s, i) => `<div class="step"><span class="n">${i + 1}</span><div><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div></div>`).join('')}
            <div class="btns">
              <button type="button" class="btn pri" data-act="opnieuw">Nieuwe aanvraag starten</button>
              <button type="button" class="btn sec" data-act="pdf">${icon.download}Aanvraag downloaden</button>
            </div>
          </div>
          ${BF.overzicht({ details: true, nummer: v.nummer })}
        </div>
      </div>` + BF.layout.footer();
  }

  function onAction(act) {
    if (act === 'pdf') return BF.offertePdf({ nummer: BF.S.verzonden.nummer });
    if (act === 'opnieuw') {
      BF.resetState();
      BF.go('product');
    }
  }

  /** Alleen bereikbaar na versturen */
  function toegang() {
    return Boolean(BF.S.verzonden);
  }

  BF.pages = BF.pages || {};
  BF.pages.bedankt = { render, onAction, toegang, focus: 'klaar-h' };
})(window.BF);