/* =====================================================================
   layout.js · Vaste delen: header, kruimelpad, footer
   Header en footer zijn (net als in het Figma-prototype) afbeeldingen van
   de webshop; op mobiel staat er een eenvoudige HTML-versie.
   ===================================================================== */
(function (BF) {
  BF.layout = {
    header: () => `
      <header class="hdr"><div class="in"><img src="img/header.png.png" width="2880" height="192" alt="Blossombs"></div></header>
      <header class="mhdr">
        <div class="usp">✓ Voor 16:00 besteld, morgen in huis</div>
        <div class="row"><span class="logo"><img src="img/logo.png.png" alt="Blossombs"></span></div>
      </header>`,

    /** terug: paginanaam (bv. 'producten'), een webadres, of leeg voor geen Terug-knop */
    crumbs: (pad, terug) => {
      let knop = '';
      if (/^(https?:)?\//.test(terug || '')) {
        knop = `<a class="terug" href="${BF.esc(terug)}">${BF.icon.back}Terug</a>`;
      } else if (terug) {
        knop = `<button type="button" data-go="${BF.esc(terug)}">${BF.icon.back}Terug</button>`;
      }
      return `
      <div class="crumbs">
        ${knop}
        <span class="path">${BF.icon.home}<span style="margin-right:10px">/</span>${BF.esc(pad)}</span>
      </div>`;
    },

    footer: () => `
      <footer class="footer">
        <img src="img/footer.jpg.jpg" width="2880" height="2070" alt="Footer met collecties, over ons, ondersteuning en nieuwsbrief">
        <div class="mfoot">
          <h4>Collecties</h4><a href="#">Originals</a><a href="#">Bedankt cadeautjes</a><a href="#">Brievenbuscadeautjes</a><a href="#">Duurzame kerstcadeautjes</a>
          <h4>Voor bedrijven</h4><a href="#">Relatiegeschenken</a><a href="#">Gepersonaliseerde Blossombs</a><a href="#">Retailers</a>
          <h4>Ondersteuning</h4><a href="#">FAQ</a><a href="#">Bezorgen</a><a href="#">Contact</a>
          <div class="c">© ${new Date().getFullYear()} Blossombs · Privacy Policy · Algemene voorwaarden</div>
        </div>
      </footer>`
  };
})(window.BF);