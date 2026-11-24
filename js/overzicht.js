/* =====================================================================
   overzicht.js · "Offerte aanvraag overzicht" (gegevens- en bedankpagina)
   ===================================================================== */
(function (BF) {
  const P = BF.price;
  const { esc, eur } = BF;

  function afbeelding(D) {
    const p = P.personalisatie(), o = P.onderdeel();
    if (p && p.img) return p.img;
    return (o && o.img) || D.galerij[0].img;
  }

  function ontwerpTekst() {
    const S = BF.S;
    if (S.ontwerp === 'laten') return 'Blossombs maakt het ontwerp';
    if (S.later) return 'Je stuurt het ontwerp later';
    if (S.bestandNaam) return `<div class="fn"><img src="img/pdf.png.png" width="20" height="20" alt="">${esc(S.bestandNaam)}</div>`;
    return '<span class="muted">Nog geen bestand</span>';
  }

  /** opties: sticky (blijft staan bij scrollen), wijzig (link terug), details (gegevens tonen) */
  BF.overzicht = (opties = {}) => {
    const S = BF.S, D = P.detail(), c = P.calc();

    // Het overzicht toont altijd bedragen excl. btw per regel
    const btwKeuze = S.btw;
    S.btw = 'excl';
    const regels = P.regels();
    S.btw = btwKeuze;

    const naam = (S.voornaam + ' ' + S.achternaam).trim();

    return `
      <aside class="ov ${opties.sticky ? 'sticky' : ''}" aria-label="Offerte aanvraag overzicht">
        <h2>Offerte aanvraag overzicht${opties.wijzig ? '<button type="button" class="lnk" data-go="product">Wijzigen</button>' : ''}</h2>
        ${opties.nummer ? `<p class="nr">Aanvraagnummer <b>${esc(opties.nummer)}</b></p>` : ''}
        <img class="th" src="${esc(afbeelding(D))}" alt="">
        <p class="pn">${esc(D.korteNaam)}</p>
        <dl class="rows">${regels.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd><dd class="p">${r[2]}</dd>`).join('')}</dl>
        ${opties.details ? `
          <div class="blk">
            <h4>Gegevens</h4>
            ${S.klant === 'bedrijf' && S.bedrijfsnaam ? esc(S.bedrijfsnaam) + (S.kvk ? ' · KVK ' + esc(S.kvk) : '') + '<br>' : ''}
            ${esc(naam)}<br>${esc(S.email)}${S.telefoon ? ' &nbsp; ' + esc(S.telefoon) : ''}
            ${BF.address.tekst() ? `<div style="margin-top:10px;line-height:1.5">${esc(BF.address.tekst())}</div>` : ''}
          </div>
          <div class="blk">
            <h4>Het ontwerp</h4>
            ${ontwerpTekst()}
            ${P.personalisatie()?.metThema && S.zin ? `<div class="light">Zin op de hoes: “${esc(S.zin)}”</div>` : ''}
          </div>` : ''}
        <div class="tot">
          <span class="t">Totaal</span>
          <div class="amt"><span>incl. BTW</span><span class="big">${eur(c.incl)}</span><span>excl. BTW</span><span>${eur(c.excl)}</span></div>
        </div>
      </aside>`;
  };
})(window.BF);