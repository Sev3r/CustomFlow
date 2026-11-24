/* =====================================================================
   pages/binnenkort.js · Tijdelijke pagina voor onderdelen die in een
   volgende fase worden gebouwd (overzicht, gegevens, custom, bedankt).
   ===================================================================== */
(function (BF) {
  const TEKST = {
    producten: ['Productoverzicht', 'Het overzicht met alle producten en de budgetrekentool volgt in fase 3.'],
    gegevens: ['Offerte aanvragen', 'De pagina waar de klant zijn gegevens invult en het ontwerp uploadt, volgt in fase 2.'],
    custom: ['Volledig custom aanvragen', 'Het formulier voor een volledig custom aanvraag volgt in fase 3.'],
    bedankt: ['Bedankt', 'De bedankpagina volgt in fase 2.']
  };

  function render(route) {
    const [titel, uitleg] = TEKST[route] || ['Pagina niet gevonden', 'Deze pagina bestaat (nog) niet.'];
    return BF.layout.header() + `
      <div class="wrap">
        ${BF.layout.crumbs(titel, 'product')}
        <div class="soon">
          <h1 class="h-am gh1">${BF.esc(titel)}</h1>
          <p class="para">${BF.esc(uitleg)}</p>
          <p style="margin-top:28px"><button type="button" class="btn pri" data-go="product">Terug naar de productpagina</button></p>
        </div>
      </div>` + BF.layout.footer();
  }

  BF.pages = BF.pages || {};
  BF.pages.binnenkort = { render };
})(window.BF);