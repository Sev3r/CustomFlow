/* =====================================================================
   pages/binnenkort.js · Product zonder uitgewerkte productpagina
   Wordt getoond als iemand rechtstreeks naar #/product/<id> gaat van een
   product dat nog niet online samen te stellen is.
   ===================================================================== */
(function (BF) {
  function render() {
    const p = CONFIG.producten.find(x => x.id === BF.S.productId);
    const titel = p ? `${p.naam} ${p.sub}` : 'Product niet gevonden';
    const uitleg = p
      ? 'Dit product kun je binnenkort online samenstellen. Nu al nodig? Vraag het aan via volledig custom, dan nemen we contact met je op.'
      : 'Dit product bestaat (nog) niet. Bekijk alle producten in het overzicht.';

    return BF.layout.header() + `
      <div class="wrap">
        ${BF.layout.crumbs(CONFIG.overzicht.kruimelpad, 'producten')}
        <div class="soon">
          <h1 class="h-am gh1">${BF.esc(titel)}</h1>
          <p class="para">${BF.esc(uitleg)}</p>
          <p style="margin-top:28px;display:flex;gap:12px;flex-wrap:wrap">
            <button type="button" class="btn pri" data-go="producten">Alle producten</button>
            ${p ? '<button type="button" class="btn sec" data-go="custom">Volledig custom aanvragen</button>' : ''}
          </p>
        </div>
      </div>` + BF.layout.footer();
  }

  BF.pages = BF.pages || {};
  BF.pages.binnenkort = { render };
})(window.BF);